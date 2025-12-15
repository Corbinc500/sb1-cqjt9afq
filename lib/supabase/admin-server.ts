import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Admin auth client - Uses anon key with cookies for session management
 * This allows admin login/logout to work without service role key
 * Safe for basic read operations on tables with proper RLS policies
 */
export async function createAdminAuthClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase configuration missing! Required:\n' +
      '  - NEXT_PUBLIC_SUPABASE_URL\n' +
      '  - NEXT_PUBLIC_SUPABASE_ANON_KEY\n\n' +
      'Please configure these in your .env file.'
    );
  }

  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}

/**
 * Admin service client - Uses service role key for privileged operations
 * Required for:
 * - Creating/updating admin_users
 * - Bulk imports
 * - Any operations that bypass RLS
 * Returns null if service role key is not configured
 */
export async function createAdminServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl,
    supabaseServiceKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}

/**
 * Legacy function - maintained for backward compatibility
 * Now uses auth client by default (safe for most operations)
 * @deprecated Use createAdminAuthClient() or createAdminServiceClient() explicitly
 */
export async function createAdminClient() {
  return createAdminAuthClient();
}

/**
 * Check if service role key is configured
 */
export function hasServiceRoleKey(): boolean {
  return !!(process.env.SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL);
}
