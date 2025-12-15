'use server';

import { createAdminServiceClient, hasServiceRoleKey } from '@/lib/supabase/admin-server';
import {
  verifyPassword,
  createSession,
  deleteSession,
  getSession,
  checkLoginAttempts,
  recordFailedLogin,
  resetFailedLogins,
  hashPassword,
} from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { generateSlug, ensureUniqueSlug } from '@/lib/utils/slug';

async function requireServiceRole() {
  if (!hasServiceRoleKey()) {
    return { error: 'This feature requires SERVICE_ROLE_KEY to be configured. Please add it to your .env file.' };
  }
  const client = await createAdminServiceClient();
  if (!client) {
    return { error: 'Unable to create admin service client.' };
  }
  return { client };
}

export async function login(formData: FormData) {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return { error: 'Username and password are required' };
  }

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { data: user } = await serviceResult.client
    .from('admin_users')
    .select('*')
    .eq('username', username)
    .maybeSingle();

  if (!user) {
    return { error: 'Invalid credentials' };
  }

  const canAttemptLogin = await checkLoginAttempts(user.id);

  if (!canAttemptLogin) {
    return { error: 'Account temporarily locked. Try again in 15 minutes.' };
  }

  const isValid = await verifyPassword(password, user.password_hash);

  if (!isValid) {
    await recordFailedLogin(user.id);
    return { error: 'Invalid credentials' };
  }

  await resetFailedLogins(user.id);
  await createSession(user.id, user.username);

  return { success: true };
}

export async function logout() {
  await deleteSession();
  return { success: true };
}

export async function requireAdmin() {
  const session = await getSession();

  if (!session) {
    throw new Error('Unauthorized');
  }

  return session;
}

export async function getSkis(page = 1, limit = 50) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const offset = (page - 1) * limit;

  const { data, error, count } = await serviceResult.client
    .from('skis')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return { error: error.message };
  }

  return { data, count };
}

export async function getSki(id: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { data, error } = await serviceResult.client
    .from('skis')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: 'Ski not found' };
  }

  return { data };
}

export async function createSki(data: any) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const baseSlug = generateSlug(data.brand, data.ski_name, data.year);
  const { data: existingSkis } = await serviceResult.client.from('skis').select('slug');
  const existingSlugs = existingSkis?.map((s) => s.slug) || [];
  const slug = ensureUniqueSlug(baseSlug, existingSlugs);

  const { error } = await serviceResult.client.from('skis').insert({ ...data, slug });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true };
}

export async function updateSki(id: string, data: any) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const baseSlug = generateSlug(data.brand, data.ski_name, data.year);
  const { data: existingSkis } = await serviceResult.client
    .from('skis')
    .select('slug')
    .neq('id', id);
  const existingSlugs = existingSkis?.map((s) => s.slug) || [];
  const slug = ensureUniqueSlug(baseSlug, existingSlugs);

  const { error } = await serviceResult.client
    .from('skis')
    .update({ ...data, slug })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true };
}

export async function deleteSki(id: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { error } = await serviceResult.client.from('skis').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true };
}

export async function getSuggestions() {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { data, error } = await serviceResult.client
    .from('suggestions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { error: error.message };
  }

  return { data };
}

export async function approveSuggestion(id: string, skiData: any) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const baseSlug = generateSlug(skiData.brand, skiData.ski_name, skiData.year);
  const { data: existingSkis } = await serviceResult.client.from('skis').select('slug');
  const existingSlugs = existingSkis?.map((s: any) => s.slug) || [];
  const slug = ensureUniqueSlug(baseSlug, existingSlugs);

  const { error: skiError } = await serviceResult.client
    .from('skis')
    .insert({ ...skiData, slug });

  if (skiError) {
    return { error: skiError.message };
  }

  const { error: suggestionError } = await serviceResult.client
    .from('suggestions')
    .update({ status: 'Approved' })
    .eq('id', id);

  if (suggestionError) {
    return { error: suggestionError.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true };
}

export async function rejectSuggestion(id: string, reason: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { error } = await serviceResult.client
    .from('suggestions')
    .update({ status: 'Rejected', rejection_reason: reason })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin');

  return { success: true };
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string
) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { data: user } = await serviceResult.client
    .from('admin_users')
    .select('*')
    .eq('id', session.userId)
    .maybeSingle();

  if (!user) {
    return { error: 'User not found' };
  }

  const isValid = await verifyPassword(currentPassword, user.password_hash);

  if (!isValid) {
    return { error: 'Current password is incorrect' };
  }

  const newPasswordHash = await hashPassword(newPassword);

  const { error } = await serviceResult.client
    .from('admin_users')
    .update({ password_hash: newPasswordHash })
    .eq('id', session.userId);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function bulkImportSkis(skisData: any[]) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { data: existingSkis } = await serviceResult.client.from('skis').select('slug');
  const existingSlugs = existingSkis?.map((s) => s.slug) || [];

  const skisToInsert = skisData.map((ski) => {
    const baseSlug = generateSlug(ski.brand, ski.ski_name, ski.year);
    const slug = ensureUniqueSlug(baseSlug, existingSlugs);
    existingSlugs.push(slug);
    return { ...ski, slug };
  });

  const { error } = await serviceResult.client.from('skis').insert(skisToInsert);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true, count: skisToInsert.length };
}

export async function backfillMissingSlugs() {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const serviceResult = await requireServiceRole();
  if ('error' in serviceResult) {
    return serviceResult;
  }

  const { data: skisWithoutSlugs, error: fetchError } = await serviceResult.client
    .from('skis')
    .select('id, brand, ski_name, year, slug')
    .or('slug.is.null,slug.eq.');

  if (fetchError) {
    return { error: fetchError.message };
  }

  if (!skisWithoutSlugs || skisWithoutSlugs.length === 0) {
    return { success: true, count: 0, message: 'No skis with missing slugs found' };
  }

  const { data: allSkis } = await serviceResult.client.from('skis').select('slug');
  const existingSlugs = allSkis?.map((s) => s.slug).filter(Boolean) || [];

  let updatedCount = 0;
  const errors = [];

  for (const ski of skisWithoutSlugs) {
    const baseSlug = generateSlug(ski.brand, ski.ski_name, ski.year);
    const slug = ensureUniqueSlug(baseSlug, existingSlugs);
    existingSlugs.push(slug);

    const { error: updateError } = await serviceResult.client
      .from('skis')
      .update({ slug })
      .eq('id', ski.id);

    if (updateError) {
      errors.push(`Failed to update ${ski.brand} ${ski.ski_name}: ${updateError.message}`);
    } else {
      updatedCount++;
    }
  }

  revalidatePath('/');
  revalidatePath('/admin');

  if (errors.length > 0) {
    return {
      success: true,
      count: updatedCount,
      message: `Updated ${updatedCount} skis. Errors: ${errors.join(', ')}`
    };
  }

  return { success: true, count: updatedCount, message: `Successfully updated ${updatedCount} skis` };
}
