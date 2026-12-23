import React, { useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useSiap } from '../context/SiapContext';
import { UserRole } from '../types';

interface RoleOption {
  key: UserRole;
  name: string;
  desc: string;
  icon: string;
  loginTitle: string;
  loginSubtitle: string;
  usernameLabel: string;
  placeholder: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    key: 'administrator',
    name: 'Administrator',
    desc: 'Akses penuh sistem',
    icon: 'admin_panel_settings',
    loginTitle: 'Login Administrator',
    loginSubtitle: 'Silakan masuk dengan akun administrator',
    usernameLabel: 'Username atau Email',
    placeholder: 'admin@misbahunnur.sch.id',
  },
  {
    key: 'guru',
    name: 'Guru / Ustadz',
    desc: 'Kelola pembelajaran',
    icon: 'school',
    loginTitle: 'Login Guru / Ustadz',
    loginSubtitle: 'Silakan masuk dengan akun guru / ustadz',
    usernameLabel: 'Username atau Email',
    placeholder: 'ahmad.syafiq@misbahunnur.sch.id',
  },
  {
    key: 'santri',
    name: 'Santri',
    desc: 'Akses informasi pribadi',
    icon: 'person',
    loginTitle: 'Login Santri',
    loginSubtitle: 'Silakan masuk dengan akun santri',
    usernameLabel: 'NIS atau Username',
    placeholder: '202501001',
  },
  {
    key: 'wali',
    name: 'Wali Santri',
    desc: 'Pantau perkembangan',
    icon: 'family_restroom',
    loginTitle: 'Login Wali Santri',
    loginSubtitle: 'Silakan masuk dengan akun wali santri',
    usernameLabel: 'Username atau Email',
    placeholder: 'hendra.wijaya@misbahunnur.sch.id',
  },
  {
    key: 'bendahara',
    name: 'Bendahara',
    desc: 'Kelola keuangan',
    icon: 'account_balance_wallet',
    loginTitle: 'Login Bendahara',
    loginSubtitle: 'Silakan masuk dengan akun bendahara',
    usernameLabel: 'Username atau Email',
    placeholder: 'bendahara@misbahunnur.sch.id',
  },
  {
    key: 'musyrif',
    name: 'Musyrif',
    desc: 'Kelola asrama santri',
    icon: 'home_work',
    loginTitle: 'Login Musyrif',
    loginSubtitle: 'Silakan masuk dengan akun musyrif',
    usernameLabel: 'Username atau Email',
    placeholder: 'musyrif@misbahunnur.sch.id',
  },
];

export const LoginScreen: React.FC = () => {
  const { loginAs, navigate, showToast } = useSiap();
  const [selectedRole, setSelectedRole] = useState<UserRole>('administrator');
  const [username, setUsername] = useState('admin@misbahunnur.sch.id');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const currentCfg = ROLE_OPTIONS.find((r) => r.key === selectedRole) ?? ROLE_OPTIONS[0];

  const handleSelectRole = (opt: RoleOption) => {
    setSelectedRole(opt.key);
    setUsername(opt.placeholder);
    setForgotMode(false);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAs(selectedRole);
    showToast(`Berhasil masuk sebagai ${currentCfg.name}.`);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      `Tautan pengaturan ulang kata sandi dikirim ke ${resetEmail || 'email terdaftar'}.`,
      'info'
    );
    setForgotMode(false);
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      {/* Top Institutional Header */}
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
                AUTHENTICATION &amp; USER MANAGEMENT
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Sistem Informasi Akademik &amp; Pesantren Terpadu (SIAP-Padu)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('ppdb-online')}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-soft text-light-on-primary-soft border border-light-primary-container/20 font-label text-label-md hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">app_registration</span>
              <span>Portal PPDB Online</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Auth Workspace */}
      <main className="flex-1 px-page-margin py-gutter-xl flex items-center">
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Left Column: Role Selection & Institutional Welcome */}
          <section className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col items-center text-center gap-gutter-sm pt-gutter-sm">
                <BrandLogo className="w-16 h-16 rounded-lg" />
                <p className="font-body text-body-sm italic text-light-primary-container">
                  Membina Generasi Qur'ani, Berilmu dan Berakhlak
                </p>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Selamat Datang
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Silakan pilih jenis akun untuk masuk ke sistem SIAP-Padu
                </p>
              </div>

              {/* 6 Role Selector Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {ROLE_OPTIONS.map((opt) => {
                  const active = opt.key === selectedRole;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectRole(opt)}
                      className={`text-left rounded-md p-gutter-md flex items-center gap-gutter-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        active
                          ? 'bg-light-primary-soft/50 border-2 border-light-primary-container'
                          : 'bg-light-surface border border-light-outline-variant hover:border-light-primary-container hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-light-primary-container text-light-on-primary-container'
                            : 'bg-light-primary-soft text-light-on-primary-soft'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">{opt.icon}</span>
                      </span>
                      <div>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {opt.name}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {opt.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quote & Footer */}
            <div className="flex flex-col gap-gutter-md pt-gutter-sm">
              <blockquote className="bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md text-center">
                <p className="font-body text-body-md italic text-light-on-surface text-pretty">
                  “Dan demikian (pula) Kami telah menjadikan kamu (umat Islam), umat yang adil dan pilihan...”
                </p>
                <footer className="font-label text-label-md text-light-primary-container mt-1">
                  (QS. Al-Baqarah: 143)
                </footer>
              </blockquote>
              <p className="font-body text-body-sm text-light-on-surface-variant text-center">
                © 2025 Pesantren Tahfizh Al-Qur'an Misbahunnur. All rights reserved.
              </p>
            </div>
          </section>

          {/* Right Column: Active Role Login Card */}
          <section className="lg:col-span-5 flex flex-col justify-center">
            <article className="bg-light-surface border border-light-outline-variant rounded-md overflow-hidden shadow-sm">
              {/* Emerald Top Banner */}
              <div className="bg-light-primary-container text-light-on-primary-container px-gutter-lg py-gutter-lg flex items-center gap-gutter-md">
                <BrandLogo className="w-12 h-12 rounded-md p-0.5" />
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm mb-1">
                    Peran Terpilih
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-primary-container">
                    {currentCfg.loginTitle}
                  </h2>
                </div>
              </div>

              {!forgotMode ? (
                <form onSubmit={handleLoginSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {currentCfg.loginSubtitle}
                  </p>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      {currentCfg.usernameLabel}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="absolute left-3.5 text-light-outline pointer-events-none"
                      >
                        <span className="material-symbols-outlined text-[18px]">person</span>
                      </span>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder={currentCfg.placeholder}
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">Password</span>
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="absolute left-3.5 text-light-outline pointer-events-none"
                      >
                        <span className="material-symbols-outlined text-[18px]">lock</span>
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                        className="w-full pl-10 pr-10 py-2.5 rounded bg-light-surface border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label="Tampilkan kata sandi"
                        className="absolute right-3 text-light-outline hover:text-light-on-surface"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>

                  <div className="flex items-center justify-between gap-gutter-sm pt-1">
                    <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-light-outline-variant text-light-primary-container focus:ring-light-primary-container"
                      />
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Ingat saya
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotMode(true)}
                      className="font-label text-label-md text-light-primary-container hover:underline"
                    >
                      Lupa Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change mt-2"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      login
                    </span>
                    <span>Masuk ke Sistem</span>
                  </button>

                  <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between text-light-on-surface-variant">
                    <button
                      type="button"
                      onClick={() => navigate('ppdb-online')}
                      className="font-body text-body-sm text-light-primary-container hover:underline"
                    >
                      Calon Santri Baru? Daftar PPDB Online
                    </button>
                    <span className="font-mono text-mono-sm text-light-primary-container">
                      SIAP-Padu v1.0.0
                    </span>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleForgotSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
                  <div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Lupa Password
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                      Masukkan email terdaftar Anda untuk menerima tautan pengaturan ulang kata sandi.
                    </p>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Email Terdaftar
                    </span>
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="absolute left-3.5 text-light-outline pointer-events-none"
                      >
                        <span className="material-symbols-outlined text-[18px]">mail</span>
                      </span>
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="email@misbahunnur.sch.id"
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container focus:outline-none"
                      />
                    </div>
                  </label>

                  <div className="bg-info-container text-on-info-container rounded-md p-gutter-md flex items-start gap-gutter-sm">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                      info
                    </span>
                    <p className="font-body text-body-sm">
                      Kami akan mengirimkan tautan reset password ke email pesantren yang terdaftar.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change ease-state-change"
                  >
                    Kirim Link Reset
                  </button>

                  <button
                    type="button"
                    onClick={() => setForgotMode(false)}
                    className="inline-flex items-center justify-center gap-1 font-label text-label-md text-light-primary-container hover:underline pt-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    <span>Kembali ke halaman login</span>
                  </button>
                </form>
              )}
            </article>
          </section>
        </div>
      </main>

      {/* Bottom Trust Bar */}
      <footer className="bg-light-primary-container text-light-on-primary-container px-page-margin py-gutter-md">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[24px] shrink-0">verified_user</span>
            <div>
              <p className="font-label text-label-lg">Aman &amp; Terpercaya</p>
              <p className="font-body text-body-sm opacity-90">Sistem terjamin keamanannya</p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[24px] shrink-0">hub</span>
            <div>
              <p className="font-label text-label-lg">Terintegrasi</p>
              <p className="font-body text-body-sm opacity-90">Semua data terhubung</p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[24px] shrink-0">devices</span>
            <div>
              <p className="font-label text-label-lg">Mudah Digunakan</p>
              <p className="font-body text-body-sm opacity-90">Antarmuka yang ramah pengguna</p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[24px] shrink-0">support_agent</span>
            <div>
              <p className="font-label text-label-lg">24/7 Support</p>
              <p className="font-body text-body-sm opacity-90">Dukungan tanpa henti</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
