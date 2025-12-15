import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * Public server client - NO cookies, safe for static/public pages
 * Uses anon key for read-only public data access
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials not configured. Database features will be unavailable.');
    return null as any;
  }

  return createSupabaseClient(supabaseUrl, supabaseAnonKey);
}
