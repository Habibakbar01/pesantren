import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAuth } from '../_lib/auth.js';
import { allowMethods, handleApiError, parseBody, sendJson } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

const confirmSchema = z.object({
  transaksiId: z.string().uuid('ID tagihan tidak valid'),
  tanggalTransfer: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
  buktiUrl: z.string().max(500).optional().nullable(),
  catatan: z.string().trim().max(300).optional().nullable(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['POST'])) return;

  const auth = await requireAuth(req, res, ['wali', 'administrator']);
  if (!auth) return;

  try {
    const body = confirmSchema.parse(parseBody(req));
    const supabase = getSupabaseAdmin();

    const { data: trx, error: trxErr } = await supabase
      .from('transaksi_spp')
      .select('id, no_invoice, status, nominal, santri_id, santri:santri_id(id, nama, wali_profile_id)')
      .eq('id', body.transaksiId)
      .single();

    if (trxErr || !trx) {
      return sendJson(res, 404, { error: 'Data tagihan tidak ditemukan.' });
    }

    const santriRel = Array.isArray(trx.santri) ? trx.santri[0] : trx.santri;
    if (auth.role === 'wali' && santriRel?.wali_profile_id !== auth.userId) {
      return sendJson(res, 403, { error: 'Anda tidak berhak mengonfirmasi tagihan santri ini.' });
    }

    if (trx.status === 'Lunas') {
      return sendJson(res, 400, { error: 'Tagihan ini sudah berstatus Lunas.' });
    }

    const { data: updated, error: updErr } = await supabase
      .from('transaksi_spp')
      .update({
        status: 'Verifikasi',
        tanggal_transfer: body.tanggalTransfer,
        bukti_url: body.buktiUrl || null,
        catatan: body.catatan || 'Bukti transfer diunggah oleh wali santri.',
      })
      .eq('id', body.transaksiId)
      .select()
      .single();

    if (updErr) throw updErr;

    await supabase.from('notifications').insert({
      target_role: 'bendahara',
      title: 'Konfirmasi Transfer SPP Masuk',
      detail: `${santriRel?.nama ?? 'Santri'} (${trx.no_invoice}) menunggu verifikasi transfer Rp ${Number(trx.nominal).toLocaleString('id-ID')}.`,
      target_path: '/keuangan/konfirmasi',
    });

    return sendJson(res, 200, {
      message: 'Konfirmasi pembayaran berhasil dikirim. Menunggu verifikasi bendahara.',
      data: updated,
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}
