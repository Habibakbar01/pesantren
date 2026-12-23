import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAuth } from '../../_lib/auth.js';
import { allowMethods, handleApiError, parseBody, sendJson } from '../../_lib/http.js';
import { getSupabaseAdmin } from '../../_lib/supabase.js';

const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['administrator', 'guru', 'bendahara', 'musyrif', 'santri', 'wali']).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  isActive: z.boolean().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;

  const auth = await requireAuth(req, res, ['administrator']);
  if (!auth) return;

  const rawId = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  if (!rawId || !z.string().uuid().safeParse(rawId).success) {
    return sendJson(res, 400, { error: 'ID pengguna tidak valid.' });
  }

  const supabase = getSupabaseAdmin();

  try {
    if (req.method === 'DELETE') {
      if (rawId === auth.userId) {
        return sendJson(res, 400, { error: 'Tidak dapat menghapus akun Anda sendiri.' });
      }
      const { error } = await supabase.auth.admin.deleteUser(rawId);
      if (error) throw error;
      return sendJson(res, 200, { message: 'Pengguna berhasil dihapus.' });
    }

    const body = updateUserSchema.parse(parseBody(req));
    const updates: Record<string, unknown> = {};
    if (body.fullName !== undefined) updates.full_name = body.fullName;
    if (body.role !== undefined) updates.role = body.role;
    if (body.phone !== undefined) updates.phone = body.phone;
    if (body.isActive !== undefined) updates.is_active = body.isActive;

    if (Object.keys(updates).length === 0) {
      return sendJson(res, 400, { error: 'Tidak ada field yang diperbarui.' });
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', rawId)
      .select()
      .single();

    if (error) throw error;

    if (body.role) {
      await supabase.auth.admin.updateUserById(rawId, {
        app_metadata: { role: body.role },
      });
    }

    return sendJson(res, 200, {
      message: 'Profil pengguna berhasil diperbarui.',
      data,
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}
