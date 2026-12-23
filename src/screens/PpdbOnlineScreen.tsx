import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage } from '../lib/constants';
import { ppdbPublicSchema } from '../schemas/domain';
import { lookupPpdbStatusPublic, registerPpdbPublic } from '../services/pesantrenService';

export const PpdbOnlineScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useSiap();

  const [nama, setNama] = useState('');
  const [jenjang, setJenjang] = useState<
    'MA Tahfizh Reguler' | 'MA IPA Tahfizh' | 'MTs Tahfizh Reguler' | 'MTs Tahfizh Putri'
  >('MA Tahfizh Reguler');
  const [asalSekolah, setAsalSekolah] = useState('');
  const [namaWali, setNamaWali] = useState('');
  const [noWa, setNoWa] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNo, setSubmittedNo] = useState<string | null>(null);

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [lookupNo, setLookupNo] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [foundApplicant, setFoundApplicant] = useState<{
    no_pendaftaran: string;
    nama: string;
    jenjang: string;
    berkas_status: string;
    jadwal_interview: string;
    status: string;
  } | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = ppdbPublicSchema.safeParse({
      nama,
      jenjang,
      asalSekolah,
      namaWali,
      noWa,
      email,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Periksa kelengkapan formulir.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerPpdbPublic({
        ...parsed.data,
        berkasStatus: 'Menunggu Berkas',
      });
      setSubmittedNo(result.no_pendaftaran);
      showToast(`Pendaftaran berhasil! Nomor registrasi: ${result.no_pendaftaran}`);
      setNama('');
      setAsalSekolah('');
      setNamaWali('');
      setNoWa('');
      setEmail('');
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupNo.trim()) return;
    setLookupLoading(true);
    setLookupError(null);
    setFoundApplicant(null);
    try {
      const data = await lookupPpdbStatusPublic(lookupNo.trim());
      setFoundApplicant(data);
    } catch (err) {
      setLookupError(extractErrorMessage(err));
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <header className="bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <BrandLogo className="w-11 h-11 rounded-md" />
            <div>
              <p className="font-label text-label-sm text-light-primary-container">
                PESANTREN TAHFIZH AL-QUR'AN
              </p>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                MISBAHUNNUR
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-gutter-md flex-wrap">
            <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              Pendaftaran Gelombang II Dibuka
            </span>
            <button
              type="button"
              onClick={() => setShowStatusModal(true)}
              className="font-label text-label-md text-light-primary-container hover:underline"
            >
              Cek Hasil Seleksi
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-gutter-md py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
            >
              Masuk SIAP-Padu
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <section className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div className="bg-light-primary-container text-light-on-primary-container rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider opacity-90">
                PPDB Tahun Ajaran 2025/2026
              </span>
              <h2 className="font-headline text-headline-lg">Penerimaan Santri Baru</h2>
              <p className="font-body text-body-md opacity-90 text-pretty">
                Membina generasi Qur'ani yang hafizh Al-Qur'an, unggul dalam akademik MTs &amp; MA,
                serta berakhlak karimah.
              </p>
            </div>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Alur Pendaftaran Online
              </h3>
              <ol className="flex flex-col gap-gutter-sm text-body-sm text-light-on-surface-variant">
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">1.</span>
                  <span>Isi formulir pendaftaran calon santri dan data orang tua/wali.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">2.</span>
                  <span>Simpan nomor registrasi yang diterbitkan sistem secara otomatis.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">3.</span>
                  <span>Panitia melakukan verifikasi berkas &amp; penjadwalan interview.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">4.</span>
                  <span>Pantau status kelulusan melalui tombol Cek Hasil Seleksi.</span>
                </li>
              </ol>
            </article>
          </section>

          <section className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Formulir Pendaftaran Calon Santri
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Data dikirim langsung ke server PPDB Misbahunnur dan divalidasi secara aman.
            </p>

            {submittedNo && (
              <div className="mt-4 rounded-md bg-success-container border border-success/30 p-4 text-on-success-container">
                <p className="font-title text-title-md">Pendaftaran Berhasil Disimpan!</p>
                <p className="font-body text-body-sm mt-1">
                  Nomor Registrasi Anda:{' '}
                  <strong className="font-mono text-mono-sm">{submittedNo}</strong>. Simpan nomor
                  ini untuk mengecek status verifikasi dan jadwal seleksi.
                </p>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-md bg-danger-container border border-danger/30 p-3 text-on-danger-container text-body-sm"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Nama Lengkap Calon Santri *</span>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Muhammad Rayyan Al-Fatih"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Jenjang / Program *</span>
                <select
                  value={jenjang}
                  onChange={(e) => setJenjang(e.target.value as typeof jenjang)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  <option value="MA Tahfizh Reguler">MA Tahfizh Reguler</option>
                  <option value="MA IPA Tahfizh">MA IPA Tahfizh</option>
                  <option value="MTs Tahfizh Reguler">MTs Tahfizh Reguler</option>
                  <option value="MTs Tahfizh Putri">MTs Tahfizh Putri</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Asal Sekolah</span>
                <input
                  type="text"
                  value={asalSekolah}
                  onChange={(e) => setAsalSekolah(e.target.value)}
                  placeholder="SDIT / MTs / SMP asal"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nama Orang Tua / Wali *</span>
                <input
                  type="text"
                  required
                  value={namaWali}
                  onChange={(e) => setNamaWali(e.target.value)}
                  placeholder="Nama lengkap wali"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nomor WhatsApp Aktif *</span>
                <input
                  type="tel"
                  required
                  value={noWa}
                  onChange={(e) => setNoWa(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Email Wali (Opsional)</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="wali@contoh.com"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>

              <div className="sm:col-span-2 pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary disabled:opacity-50"
                >
                  {submitting ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>

      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Cek Status Seleksi PPDB
              </h3>
              <button type="button" onClick={() => setShowStatusModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleLookup} className="mt-4 flex gap-2">
              <input
                type="text"
                required
                value={lookupNo}
                onChange={(e) => setLookupNo(e.target.value)}
                placeholder="Mis. PPDB-2025-0142"
                className="flex-1 rounded border border-light-outline-variant px-3 py-2 text-body-md"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50"
              >
                {lookupLoading ? '...' : 'Cari'}
              </button>
            </form>

            {lookupError && (
              <p className="mt-3 text-body-sm text-danger">{lookupError}</p>
            )}

            {foundApplicant && (
              <div className="mt-4 rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Nomor Registrasi</span>
                  <strong className="font-mono">{foundApplicant.no_pendaftaran}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Nama</span>
                  <strong>{foundApplicant.nama}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Jenjang</span>
                  <span>{foundApplicant.jenjang}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Berkas</span>
                  <span>{foundApplicant.berkas_status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Jadwal Interview</span>
                  <span>{foundApplicant.jadwal_interview}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-light-outline-variant">
                  <span className="text-light-on-surface-variant">Status Seleksi</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    {foundApplicant.status}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
