import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAuth } from '../_lib/auth.js';
import { allowMethods, handleApiError, parseBody, parsePagination, sendJson } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

const createUserSchema = z.object({
  email: z.string().trim().email('Email tidak valid'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  role: z.enum(['administrator', 'guru', 'bendahara', 'musyrif', 'santri', 'wali']),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  linkSantriId: z.string().uuid().optional().or(z.literal('')),
  linkWaliSantriId: z.string().uuid().optional().or(z.literal('')),
  linkPegawaiId: z.string().uuid().optional().or(z.literal('')),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;

  const auth = await requireAuth(req, res, ['administrator']);
  if (!auth) return;

  const supabase = getSupabaseAdmin();

  try {
    if (req.method === 'GET') {
      const { page, limit, offset, q } = parsePagination(req.query);
      const roleFilter = Array.isArray(req.query.role) ? req.query.role[0] : req.query.role;

      let query = supabase
        .from('profiles')
        .select('id, email, full_name, role, phone, nip, nis, is_active, created_at, updated_at', {
          count: 'exact',
        })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (q) {
        query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%`);
      }
      if (roleFilter && roleFilter !== 'semua') {
        query = query.eq('role', roleFilter);
      }

      const { data, count, error } = await query;
      if (error) throw error;

      return sendJson(res, 200, {
        data: data ?? [],
        pagination: {
          page,
          limit,
          total: count ?? 0,
          totalPages: Math.max(1, Math.ceil((count ?? 0) / limit)),
        },
      });
    }

    const body = createUserSchema.parse(parseBody(req));

    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: body.email,
      password: body.password,
      email_confirm: true,
      app_metadata: { role: body.role },
      user_metadata: { full_name: body.fullName, phone: body.phone || null },
    });

    if (createErr || !created.user) {
      return sendJson(res, 400, {
        error: createErr?.message || 'Gagal membuat akun pengguna baru.',
      });
    }

    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .upsert({
        id: created.user.id,
        email: body.email,
        full_name: body.fullName,
        role: body.role,
        phone: body.phone || null,
        is_active: true,
      })
      .select()
      .single();

    if (profErr) throw profErr;

    if (body.linkPegawaiId) {
      await supabase
        .from('pegawai')
        .update({ profile_id: created.user.id })
        .eq('id', body.linkPegawaiId);
    }
    if (body.linkSantriId) {
      await supabase
        .from('santri')
        .update({ profile_id: created.user.id })
        .eq('id', body.linkSantriId);
    }
    if (body.linkWaliSantriId) {
      await supabase
        .from('santri')
        .update({ wali_profile_id: created.user.id })
        .eq('id', body.linkWaliSantriId);
    }

    return sendJson(res, 201, {
      message: 'Pengguna berhasil dibuat.',
      data: profile,
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}
