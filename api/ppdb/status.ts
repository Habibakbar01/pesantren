import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { allowMethods, handleApiError, sendJson } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

const lookupSchema = z.object({
  no: z.string().trim().min(4, 'Masukkan nomor pendaftaran minimal 4 karakter').max(40),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['GET'])) return;

  try {
    const rawNo = Array.isArray(req.query.no) ? req.query.no[0] : req.query.no;
    const { no } = lookupSchema.parse({ no: rawNo || '' });
    const supabase = getSupabaseAdmin();

    // Only returns non-sensitive public registration fields (no phone/email/PII leak)
    const { data, error } = await supabase
      .from('ppdb_applicants')
      .select('no_pendaftaran, nama, jenjang, berkas_status, jadwal_interview, status, created_at')
      .ilike('no_pendaftaran', no)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return sendJson(res, 404, {
        error: `Nomor pendaftaran "${no}" tidak ditemukan.`,
      });
    }

    return sendJson(res, 200, { data });
  } catch (err) {
    return handleApiError(res, err);
  }
}
