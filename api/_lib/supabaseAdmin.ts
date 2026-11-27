import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/types/supabase.js';

export function createSupabaseAdminClient(): SupabaseClient<Database> {
  const url = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Server Supabase configuration missing: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.',
    );
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
