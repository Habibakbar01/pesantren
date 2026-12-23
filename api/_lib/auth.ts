import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendJson } from './http.js';
import { getSupabaseAdmin } from './supabase.js';

export type AppRole =
  | 'administrator'
  | 'guru'
  | 'bendahara'
  | 'musyrif'
  | 'santri'
  | 'wali';

export interface AuthContext {
  userId: string;
  email: string;
  role: AppRole;
  fullName: string;
}

export async function requireAuth(
  req: VercelRequest,
  res: VercelResponse,
  allowedRoles?: AppRole[]
): Promise<AuthContext | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendJson(res, 401, { error: 'Autentikasi diperlukan. Silakan masuk terlebih dahulu.' });
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    sendJson(res, 401, { error: 'Token sesi tidak valid.' });
    return null;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      sendJson(res, 401, { error: 'Sesi Anda telah berakhir atau tidak valid.' });
      return null;
    }

    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, is_active')
      .eq('id', data.user.id)
      .single();

    if (profErr || !profile) {
      sendJson(res, 403, { error: 'Profil pengguna belum terdaftar.' });
      return null;
    }

    if (!profile.is_active) {
      sendJson(res, 403, { error: 'Akun Anda sedang dinonaktifkan oleh administrator.' });
      return null;
    }

    if (allowedRoles && !allowedRoles.includes(profile.role as AppRole)) {
      sendJson(res, 403, {
        error: 'Anda tidak memiliki hak akses untuk tindakan ini.',
      });
      return null;
    }

    return {
      userId: profile.id,
      email: profile.email,
      role: profile.role as AppRole,
      fullName: profile.full_name,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memverifikasi autentikasi.';
    sendJson(res, 500, { error: message });
    return null;
  }
}
