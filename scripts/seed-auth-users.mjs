/**
 * Seed demo Auth users in Supabase Auth and link them to profiles/pegawai/santri.
 * Usage:
 *   Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SEED_DEFAULT_PASSWORD in .env.local
 *   then run: node scripts/seed-auth-users.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.SEED_DEFAULT_PASSWORD;

if (!url || !serviceKey || !password) {
  console.error('Error: Pastikan SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, dan SEED_DEFAULT_PASSWORD sudah di-set di .env.local.');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_USERS = [
  { email: 'admin@misbahunnur.sch.id', full_name: 'Administrator Sistem', role: 'administrator', pegawaiNip: '19870622021' },
  { email: 'guru@misbahunnur.sch.id', full_name: 'Ust. H. Ahmad Syafiq, Lc.', role: 'guru', pegawaiNip: '19840512001' },
  { email: 'bendahara@misbahunnur.sch.id', full_name: 'Ibu Siti Rahmawati, S.E.', role: 'bendahara', pegawaiNip: '19920720011' },
  { email: 'musyrif@misbahunnur.sch.id', full_name: 'Ust. Abdul Mughni', role: 'musyrif', pegawaiNip: '19900215007' },
  { email: 'santri@misbahunnur.sch.id', full_name: 'Ahmad Fauzan', role: 'santri', santriNis: '202501001' },
  { email: 'wali@misbahunnur.sch.id', full_name: 'H. Hendra Wijaya', role: 'wali', waliOfNisList: ['202501001', '202501013'] },
];

const failures = [];

function recordFailure(message) {
  failures.push(message);
  console.error(`Gagal: ${message}`);
}

// Supabase tidak melempar error untuk query yang gagal, dan update tanpa baris
// yang cocok dianggap sukses. Keduanya dicek di sini.
async function linkRows(table, values, column, keys, label) {
  const { data, error } = await supabase.from(table).update(values).in(column, keys).select(column);
  if (error) {
    recordFailure(`${label}: ${error.message}`);
    return;
  }
  const found = new Set(data.map((row) => row[column]));
  const missing = keys.filter((key) => !found.has(key));
  if (missing.length > 0) {
    recordFailure(`${label}: ${column} ${missing.join(', ')} tidak ditemukan. Jalankan supabase/seed.sql dulu.`);
  }
}

async function run() {
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({ perPage: 200 });
  if (listErr) throw listErr;

  for (const u of DEMO_USERS) {
    let authUser = listData.users.find((x) => x.email?.toLowerCase() === u.email.toLowerCase());
    if (!authUser) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password,
        email_confirm: true,
        app_metadata: { role: u.role },
        user_metadata: { full_name: u.full_name },
      });
      if (error) {
        recordFailure(`membuat akun ${u.email}: ${error.message}`);
        continue;
      }
      authUser = data.user;
      console.log(`Created auth user: ${u.email} (${u.role})`);
    } else {
      console.log(`Auth user exists: ${u.email}`);
    }

    const { error: profileErr } = await supabase.from('profiles').upsert({
      id: authUser.id,
      email: u.email,
      full_name: u.full_name,
      role: u.role,
      is_active: true,
    });
    if (profileErr) {
      recordFailure(`menyimpan profil ${u.email}: ${profileErr.message}`);
      continue;
    }

    if (u.pegawaiNip) {
      await linkRows('pegawai', { profile_id: authUser.id }, 'nip', [u.pegawaiNip], `menautkan pegawai ${u.email}`);
    }
    if (u.santriNis) {
      await linkRows('santri', { profile_id: authUser.id }, 'nis', [u.santriNis], `menautkan santri ${u.email}`);
    }
    if (u.waliOfNisList) {
      await linkRows('santri', { wali_profile_id: authUser.id }, 'nis', u.waliOfNisList, `menautkan anak ${u.email}`);
    }
  }

  if (failures.length > 0) {
    console.error(`Seed Auth users belum lengkap: ${failures.length} langkah gagal. Perbaiki lalu jalankan ulang.`);
    process.exitCode = 1;
    return;
  }
  console.log('Seed Auth users selesai.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
