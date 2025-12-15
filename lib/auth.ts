import { cookies } from 'next/headers';
import { createAdminServiceClient, hasServiceRoleKey } from './supabase/admin-server';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

export interface SessionData {
  userId: string;
  username: string;
  expiresAt: number;
  [key: string]: any;
}

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET environment variable is not set');
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string, username: string) {
  const expiresAt = Date.now() + SESSION_DURATION;
  const session: SessionData = { userId, username, expiresAt };

  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(new Date(expiresAt))
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: new Date(expiresAt),
    path: '/',
  });

  return token;
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const session = payload as unknown as SessionData;

    if (session.expiresAt < Date.now()) {
      await deleteSession();
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function ensureAdminExists() {
  if (!hasServiceRoleKey()) {
    console.warn(
      'SERVICE_ROLE_KEY not configured. Admin user creation skipped.\n' +
      'To enable full admin features, configure:\n' +
      '  - SERVICE_ROLE_KEY in your .env file'
    );
    return;
  }

  const supabase = await createAdminServiceClient();

  if (!supabase) {
    console.warn('Unable to create admin service client. Admin user creation skipped.');
    return;
  }

  const { data: existingAdmin } = await supabase
    .from('admin_users')
    .select('id')
    .limit(1)
    .maybeSingle();

  if (!existingAdmin) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD;

    if (!password) {
      console.warn('ADMIN_PASSWORD environment variable is not set. Cannot create admin user.');
      return;
    }

    const passwordHash = await hashPassword(password);

    const { error } = await supabase.from('admin_users').insert({
      username,
      password_hash: passwordHash,
    });

    if (error) {
      console.error('Error creating admin user:', error);
    } else {
      console.log('Admin user created successfully');
    }
  }
}

export async function checkLoginAttempts(userId: string): Promise<boolean> {
  const supabase = await createAdminServiceClient();

  if (!supabase) {
    console.error('Service role key required for admin authentication');
    return false;
  }

  const { data: user } = await supabase
    .from('admin_users')
    .select('failed_login_attempts, locked_until')
    .eq('id', userId)
    .maybeSingle();

  if (!user) return false;

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    return false;
  }

  if (user.failed_login_attempts >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = new Date(Date.now() + LOCKOUT_DURATION);
    await supabase
      .from('admin_users')
      .update({ locked_until: lockedUntil.toISOString() })
      .eq('id', userId);
    return false;
  }

  return true;
}

export async function recordFailedLogin(userId: string) {
  const supabase = await createAdminServiceClient();

  if (!supabase) {
    console.error('Service role key required for admin authentication');
    return;
  }

  const { data: user } = await supabase
    .from('admin_users')
    .select('failed_login_attempts')
    .eq('id', userId)
    .maybeSingle();

  if (user) {
    await supabase
      .from('admin_users')
      .update({ failed_login_attempts: (user.failed_login_attempts || 0) + 1 })
      .eq('id', userId);
  }
}

export async function resetFailedLogins(userId: string) {
  const supabase = await createAdminServiceClient();

  if (!supabase) {
    console.error('Service role key required for admin authentication');
    return;
  }

  await supabase
    .from('admin_users')
    .update({ failed_login_attempts: 0, locked_until: null })
    .eq('id', userId);
}

export async function verifyAdmin(): Promise<SessionData | null> {
  return getSession();
}
