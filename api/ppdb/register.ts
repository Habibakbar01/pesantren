import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { allowMethods, handleApiError, parseBody, sendJson } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

const registerSchema = z.object({
  nama: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter').max(120),
  jenjang: z.enum([
    'MA Tahfizh Reguler',
    'MA IPA Tahfizh',
    'MTs Tahfizh Reguler',
    'MTs Tahfizh Putri',
  ]),
  asalSekolah: z.string().trim().max(120).optional().or(z.literal('')),
  namaWali: z.string().trim().min(3, 'Nama orang tua/wali minimal 3 karakter').max(120),
  noWa: z
    .string()
    .trim()
    .min(9, 'Nomor WhatsApp tidak valid')
    .max(25)
    .regex(/^[0-9+\-\s()]+$/, 'Format nomor WhatsApp hanya boleh angka, +, -'),
  email: z.string().trim().email('Email tidak valid').optional().or(z.literal('')),
  berkasStatus: z.string().trim().max(60).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['POST'])) return;

  try {
    const body = registerSchema.parse(parseBody(req));
    const supabase = getSupabaseAdmin();

    const year = new Date().getFullYear();
    const { count } = await supabase
      .from('ppdb_applicants')
      .select('id', { count: 'exact', head: true });

    const seq = String((count ?? 0) + 146).padStart(4, '0');
    const suffix = Math.floor(Math.random() * 90 + 10);
    const noPendaftaran = `PPDB-${year}-${seq}`;

    const attemptInsert = async (regNo: string) =>
      supabase
        .from('ppdb_applicants')
        .insert({
          no_pendaftaran: regNo,
          nama: body.nama,
          jenjang: body.jenjang,
          asal_sekolah: body.asalSekolah || null,
          nama_wali: body.namaWali,
          no_wa: body.noWa,
          email: body.email || null,
          berkas_status: body.berkasStatus || 'Menunggu Berkas',
          jadwal_interview: 'Menunggu Jadwal',
          status: 'Verifikasi',
        })
        .select('id, no_pendaftaran, nama, jenjang, status, berkas_status, jadwal_interview, created_at')
        .single();

    let { data, error } = await attemptInsert(noPendaftaran);
    if (error?.code === '23505') {
      ({ data, error } = await attemptInsert(`PPDB-${year}-${seq}${suffix}`));
    }
    if (error) throw error;

    await supabase.from('notifications').insert({
      target_role: 'administrator',
      title: 'Pendaftar PPDB Baru Masuk',
      detail: `${body.nama} (${data?.no_pendaftaran}) mendaftar ke ${body.jenjang}.`,
      target_path: '/ppdb/verifikasi',
    });

    return sendJson(res, 201, {
      message: 'Pendaftaran berhasil diterima.',
      data,
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}
