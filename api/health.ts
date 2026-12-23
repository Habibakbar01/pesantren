import type { VercelRequest, VercelResponse } from '@vercel/node';
import { allowMethods, sendJson } from './_lib/http.js';
import { getSupabaseEnv } from './_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['GET'])) return;

  const env = getSupabaseEnv();
  return sendJson(res, 200, {
    status: 'ok',
    service: 'SIAP-Padu Misbahunnur API',
    timestamp: new Date().toISOString(),
    supabaseConfigured: env.configured,
  });
}
