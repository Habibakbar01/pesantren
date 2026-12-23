import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedAdmin: SupabaseClient | null = null;

export function getSupabaseEnv() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    url: url || '',
    serviceRoleKey: serviceRoleKey || '',
    configured: Boolean(url && serviceRoleKey),
  };
}

export function getSupabaseAdmin(): SupabaseClient {
  const { url, serviceRoleKey, configured } = getSupabaseEnv();
  if (!configured) {
    throw new Error(
      'Server belum dikonfigurasi: SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi.'
    );
  }
  if (!cachedAdmin) {
    cachedAdmin = createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedAdmin;
}
