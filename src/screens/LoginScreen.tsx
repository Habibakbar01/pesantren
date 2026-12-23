import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { ConfigBanner } from '../components/ui/DataFeedback';
import { useAuth } from '../context/AuthContext';
import { useSiap } from '../context/SiapContext';
import { ROLE_HOME_PATH, ROLE_LABELS } from '../lib/constants';
import { loginSchema } from '../schemas/domain';
import { UserRole } from '../types';

const ROLE_ORDER: UserRole[] = [
  'administrator',
  'guru',
  'bendahara',
  'musyrif',
  'santri',
  'wali',
];

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, role, signIn, resetPassword, isConfigured } = useAuth();
  const { showToast } = useSiap();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetInfo, setResetInfo] = useState<string | null>(null);

  useEffect(() => {
    if (user && role) {
      navigate(ROLE_HOME_PATH[role], { replace: true });
    }
  }, [user, role, navigate]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Periksa email dan kata sandi Anda.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(parsed.data.email, parsed.data.password);
    setSubmitting(false);

    if (res.error || !res.role) {
      setFormError(res.error || 'Gagal masuk ke sistem.');
      return;
    }

    showToast(`Berhasil masuk sebagai ${ROLE_LABELS[res.role].name}.`);
    navigate(ROLE_HOME_PATH[res.role], { replace: true });
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setResetInfo(null);
    if (!resetEmail.trim()) {
      setFormError('Masukkan email akun terdaftar.');
      return;
    }
    setSubmitting(true);
    const res = await resetPassword(resetEmail);
    setSubmitting(false);
    if (res.error) {
      setFormError(res.error);
      return;
    }
    setResetInfo(`Tautan reset kata sandi telah dikirim ke ${resetEmail.trim()}.`);
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <header className="bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <BrandLogo className="w-11 h-11 rounded-md" />
            <div>
              <p className="font-label text-label-md text-light-primary-container">
                PESANTREN TAHFIZH AL-QUR'AN
              </p>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                MISBAHUNNUR
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-gutter-lg flex-wrap">
            <div className="text-right">
              <p className="font-label text-label-lg text-light-primary-container">
                AUTHENTICATION &amp; RBAC
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Sistem Informasi Akademik &amp; Pesantren Terpadu (SIAP-Padu)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/ppdb-online')}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-soft text-light-on-primary-soft border border-light-primary-container/20 font-label text-label-md hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">app_registration</span>
              <span>Portal PPDB Online</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-gutter-xl flex items-center">
        <div className="max-w-7xl w-full mx-auto flex flex-col gap-gutter-md">
          {!isConfigured && <ConfigBanner />}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
            {/* Left Column: Role Overview */}
            <section className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex flex-col items-center text-center gap-gutter-sm pt-gutter-sm">
                  <BrandLogo className="w-16 h-16 rounded-lg" />
                  <p className="font-body text-body-sm italic text-light-primary-container">
                    Membina Generasi Qur'ani, Berilmu dan Berakhlak
                  </p>
                  <h2 className="font-headline text-headline-lg text-light-on-surface">
                    Selamat Datang di SIAP-Padu
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Masuk dengan email &amp; kata sandi terdaftar. Hak akses portal ditentukan
                    secara otomatis oleh sistem (Supabase Auth &amp; RBAC).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {ROLE_ORDER.map((r) => {
                    const info = ROLE_LABELS[r];
                    return (
                      <div
                        key={r}
                        className="rounded-md p-gutter-md flex items-center gap-gutter-md bg-light-surface-container-low border border-light-outline-variant"
                      >
                        <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-light-primary-soft text-light-on-primary-soft">
                          <span className="material-symbols-outlined text-[20px]">{info.icon}</span>
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-title text-title-md text-light-on-surface">
                            {info.name}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {info.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-light-primary-soft/40 border border-light-primary-container/20 rounded-md px-gutter-md py-gutter-sm flex items-center gap-2 text-body-sm text-light-on-primary-soft">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                <span>
                  Akses dilindungi Supabase Auth, JWT Session, dan PostgreSQL Row Level Security
                  (RLS).
                </span>
              </div>
            </section>

            {/* Right Column: Login Form */}
            <section className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-center gap-gutter-lg">
              {!forgotMode ? (
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-md" noValidate>
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Masuk ke Sistem
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      Gunakan akun resmi yang telah diterbitkan oleh administrator pesantren.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-md bg-danger-container border border-danger/30 px-3 py-2.5 text-on-danger-container font-body text-body-sm flex items-start gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                        error
                      </span>
                      <span>{formError}</span>
                    </div>
                  )}

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">Email</span>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@misbahunnur.sch.id"
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary-container"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Kata Sandi
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 pr-11 text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary-container"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setFormError(null);
                        setResetEmail(email);
                      }}
                      className="font-label text-label-sm text-light-primary-container hover:underline"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="w-full py-2.5 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Memverifikasi...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[20px]">login</span>
                        <span>Masuk Sekarang</span>
                      </>
                    )}
                  </button>

                  <div className="pt-3 border-t border-light-outline-variant text-center">
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Calon santri baru?{' '}
                      <button
                        type="button"
                        onClick={() => navigate('/ppdb-online')}
                        className="font-label text-label-sm text-light-primary-container hover:underline"
                      >
                        Daftar PPDB Online
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleForgotSubmit} className="flex flex-col gap-gutter-md">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Reset Kata Sandi
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      Masukkan email terdaftar untuk menerima tautan pengaturan ulang kata sandi.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-md bg-danger-container border border-danger/30 px-3 py-2 text-on-danger-container text-body-sm"
                    >
                      {formError}
                    </div>
                  )}
                  {resetInfo && (
                    <div className="rounded-md bg-success-container border border-success/30 px-3 py-2 text-on-success-container text-body-sm">
                      {resetInfo}
                    </div>
                  )}

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md">Email Terdaftar</span>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="nama@misbahunnur.sch.id"
                      className="rounded-md border border-light-outline-variant px-3 py-2.5 text-body-md"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="w-full py-2.5 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary disabled:opacity-50"
                  >
                    {submitting ? 'Mengirim...' : 'Kirim Tautan Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setFormError(null);
                      setResetInfo(null);
                    }}
                    className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    Kembali ke halaman login
                  </button>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
