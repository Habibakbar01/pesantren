import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAuth } from '../_lib/auth.js';
import { allowMethods, handleApiError, parseBody, sendJson } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

const verifySchema = z.object({
  transaksiId: z.string().uuid('ID transaksi tidak valid'),
  action: z.enum(['approve', 'reject']),
  catatan: z.string().trim().max(300).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['POST'])) return;

  const auth = await requireAuth(req, res, ['administrator', 'bendahara']);
  if (!auth) return;

  try {
    const body = verifySchema.parse(parseBody(req));
    const supabase = getSupabaseAdmin();

    const { data: existing, error: fetchErr } = await supabase
      .from('transaksi_spp')
      .select('id, no_invoice, santri_id, santri:santri_id(nama, wali_profile_id)')
      .eq('id', body.transaksiId)
      .single();

    if (fetchErr || !existing) {
      return sendJson(res, 404, { error: 'Transaksi tidak ditemukan.' });
    }

    const nextStatus = body.action === 'approve' ? 'Lunas' : 'Belum Dibayar';
    const updatePayload =
      body.action === 'approve'
        ? {
            status: nextStatus,
            tanggal_bayar: new Date().toISOString().slice(0, 10),
            verified_by: auth.userId,
            verified_at: new Date().toISOString(),
            catatan: body.catatan || 'Diverifikasi lunas oleh bendahara.',
          }
        : {
            status: nextStatus,
            verified_by: auth.userId,
            verified_at: new Date().toISOString(),
            catatan: body.catatan || 'Bukti transfer ditolak, silakan unggah ulang.',
          };

    const { data: updated, error: updErr } = await supabase
      .from('transaksi_spp')
      .update(updatePayload)
      .eq('id', body.transaksiId)
      .select()
      .single();

    if (updErr) throw updErr;

    const santriRel = Array.isArray(existing.santri) ? existing.santri[0] : existing.santri;
    if (santriRel?.wali_profile_id) {
      await supabase.from('notifications').insert({
        user_id: santriRel.wali_profile_id,
        title:
          body.action === 'approve'
            ? `Pembayaran ${existing.no_invoice} Diverifikasi`
            : `Pembayaran ${existing.no_invoice} Perlu Diperbaiki`,
        detail:
          body.action === 'approve'
            ? `Tagihan untuk ${santriRel.nama} telah dinyatakan Lunas.`
            : body.catatan || 'Mohon periksa kembali bukti transfer yang dikirim.',
        target_path: '/wali/pembayaran',
      });
    }

    return sendJson(res, 200, {
      message:
        body.action === 'approve'
          ? 'Pembayaran berhasil diverifikasi sebagai Lunas.'
          : 'Pembayaran ditolak dan dikembalikan ke status Belum Dibayar.',
      data: updated,
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}
