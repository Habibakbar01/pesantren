import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ZodError } from 'zod';

export function sendJson(res: VercelResponse, status: number, payload: unknown) {
  return res.status(status).json(payload);
}

export function allowMethods(req: VercelRequest, res: VercelResponse, methods: string[]) {
  if (!req.method || !methods.includes(req.method)) {
    res.setHeader('Allow', methods.join(', '));
    sendJson(res, 405, { error: `Metode ${req.method} tidak diizinkan.` });
    return false;
  }
  return true;
}

export function parseBody<T = unknown>(req: VercelRequest): T {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as T;
  }
  return (req.body ?? {}) as T;
}

export function handleApiError(res: VercelResponse, error: unknown) {
  if (error instanceof ZodError) {
    return sendJson(res, 400, {
      error: 'Validasi data gagal.',
      details: error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  const errObj = error as { code?: string; message?: string; status?: number };
  if (errObj?.code === '23505') {
    return sendJson(res, 409, { error: 'Data duplikat sudah terdaftar di database.' });
  }
  if (errObj?.code === '23503') {
    return sendJson(res, 400, { error: 'Referensi data terkait tidak valid.' });
  }
  if (errObj?.code === '22P02') {
    return sendJson(res, 400, { error: 'Format parameter atau ID tidak valid.' });
  }

  console.error('[API Error]', errObj?.message || error);
  return sendJson(res, errObj?.status || 500, {
    error: errObj?.message || 'Terjadi kesalahan internal server.',
  });
}

export function parsePagination(query: VercelRequest['query']) {
  const pageRaw = Number(Array.isArray(query.page) ? query.page[0] : query.page);
  const limitRaw = Number(Array.isArray(query.limit) ? query.limit[0] : query.limit);
  const qRaw = Array.isArray(query.q) ? query.q[0] : query.q;

  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const limit =
    Number.isFinite(limitRaw) && limitRaw >= 1 && limitRaw <= 100
      ? Math.floor(limitRaw)
      : 20;
  const offset = (page - 1) * limit;
  const q = typeof qRaw === 'string' ? qRaw.trim() : '';

  return { page, limit, offset, q };
}
