import React, { useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useSiap } from '../context/SiapContext';

export const PpdbOnlineScreen: React.FC = () => {
  const { navigate, ppdbList, addPpdbApplicant } = useSiap();
  const [nama, setNama] = useState('');
  const [jenjang, setJenjang] = useState('MA Tahfizh Reguler');
  const [namaWali, setNamaWali] = useState('');
  const [noWa, setNoWa] = useState('');
  const [fileName, setFileName] = useState('');
  const [submittedNo, setSubmittedNo] = useState<string | null>(null);

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [lookupNo, setLookupNo] = useState('PPDB-2025-0142');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    const regNo = addPpdbApplicant({
      nama: nama.trim(),
      jenjang,
      namaWali: namaWali.trim() || 'Orang Tua / Wali',
      noWa: noWa.trim() || '0812-3456-7890',
      berkas: fileName ? 'Lengkap (4/4)' : 'Menunggu Berkas',
      jadwalInterview: 'Menunggu Jadwal',
      status: 'Verifikasi',
    });
    setSubmittedNo(regNo);
    setNama('');
    setNamaWali('');
    setNoWa('');
    setFileName('');
  };

  const foundApplicant = ppdbList.find(
    (p) =>
      p.noPendaftaran.toLowerCase() === lookupNo.trim().toLowerCase() ||
      p.nama.toLowerCase().includes(lookupNo.trim().toLowerCase())
  );

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      {/* Public PPDB Header */}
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
              onClick={() => navigate('login')}
              className="px-gutter-md py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
            >
              Masuk SIAP-Padu
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Column: Info Program & Alur Pendaftaran (5 cols) */}
          <section className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div className="bg-light-primary-container text-light-on-primary-container rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider opacity-90">
                PPDB Tahun Ajaran 2025/2026
              </span>
              <h2 className="font-headline text-headline-lg">Penerimaan Santri Baru</h2>
              <p className="font-body text-body-md opacity-90 text-pretty">
                Membina generasi Qur'ani yang hafizh Al-Qur'an, unggul dalam akademik MTs &amp; MA, serta berakhlak karimah.
              </p>
            </div>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Alur Pendaftaran Online
              </h3>
              <ol className="flex flex-col gap-gutter-sm text-body-sm text-light-on-surface-variant">
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">1.</span>
                  <span>Isi formulir registrasi calon santri &amp; wali secara online.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">2.</span>
                  <span>Unggah berkas (KK, Akta Kelahiran, Rapor, Pas Foto).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">3.</span>
                  <span>Ikuti tes baca Al-Qur'an &amp; wawancara sesuai jadwal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-label text-light-primary-container tabular-nums">4.</span>
                  <span>Lihat pengumuman hasil seleksi &amp; lakukan daftar ulang.</span>
                </li>
              </ol>
            </article>
          </section>

          {/* Right Column: Formulir Registrasi Online & Upload Berkas (7 cols) */}
          <section className="lg:col-span-7">
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Formulir Registrasi Calon Santri
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Lengkapi biodata calon santri dan unggah dokumen persyaratan
                </p>
              </header>

              {submittedNo && (
                <div className="bg-success-container text-on-success-container rounded-md p-gutter-md flex items-center justify-between gap-4">
                  <div>
                    <p className="font-title text-title-md">Pendaftaran Berhasil Diterima</p>
                    <p className="font-body text-body-sm">
                      Nomor Pendaftaran Anda: <strong className="font-mono">{submittedNo}</strong>. Simpan nomor ini untuk Cek Hasil Seleksi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLookupNo(submittedNo);
                      setShowStatusModal(true);
                    }}
                    className="px-3 py-1.5 rounded bg-light-surface text-light-primary-container font-label text-label-sm shrink-0"
                  >
                    Cek Status
                  </button>
                </div>
              )}

              <form onSubmit={handleRegister} className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      Nama Lengkap Calon Santri
                    </span>
                    <input
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Contoh: Muhammad Rayyan Al-Fatih"
                      required
                      className="rounded border border-light-outline-variant bg-light-surface text-body-md px-3 py-2"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      Jenjang Pilihan
                    </span>
                    <select
                      value={jenjang}
                      onChange={(e) => setJenjang(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface text-body-md px-3 py-2"
                    >
                      <option>MA Tahfizh Reguler</option>
                      <option>MA IPA Tahfizh</option>
                      <option>MTs Tahfizh Putra</option>
                      <option>MTs Tahfizh Putri</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      Nama Wali Santri
                    </span>
                    <input
                      type="text"
                      value={namaWali}
                      onChange={(e) => setNamaWali(e.target.value)}
                      placeholder="Nama orang tua / wali"
                      required
                      className="rounded border border-light-outline-variant bg-light-surface text-body-md px-3 py-2"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      No. WhatsApp Wali Aktif
                    </span>
                    <input
                      type="tel"
                      value={noWa}
                      onChange={(e) => setNoWa(e.target.value)}
                      placeholder="0812-3456-7890"
                      required
                      className="rounded border border-light-outline-variant bg-light-surface text-body-md px-3 py-2"
                    />
                  </label>
                </div>

                {/* Upload Berkas Box */}
                <label className="border-2 border-dashed border-light-outline-variant rounded-md p-gutter-md bg-light-surface-container-low flex flex-col items-center text-center gap-1.5 cursor-pointer hover:border-light-primary-container">
                  <span className="material-symbols-outlined text-[28px] text-light-primary-container">
                    cloud_upload
                  </span>
                  <p className="font-label text-label-md text-light-on-surface">
                    {fileName
                      ? `Berkas dipilih: ${fileName}`
                      : 'Unggah Berkas Persyaratan (KK, Akta, Rapor, Foto)'}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Format PDF atau JPG, maksimal 5 MB per berkas
                  </p>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                  />
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  <span>Kirim Pendaftaran PPDB</span>
                </button>
              </form>
            </article>
          </section>
        </div>
      </main>

      <footer className="bg-light-primary-container text-light-on-primary-container px-page-margin py-gutter-md text-center">
        <p className="font-body text-body-sm">
          © 2025 Pesantren Tahfizh Al-Qur'an Misbahunnur • Panitia PPDB Online
        </p>
      </footer>

      {/* Cek Hasil Seleksi Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Cek Hasil Seleksi PPDB
              </h3>
              <button type="button" onClick={() => setShowStatusModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Masukkan No. Pendaftaran atau Nama</span>
                <input
                  type="text"
                  value={lookupNo}
                  onChange={(e) => setLookupNo(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md font-mono"
                />
              </label>

              {foundApplicant ? (
                <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                  <p className="font-mono text-mono-sm text-light-primary-container">
                    {foundApplicant.noPendaftaran}
                  </p>
                  <p className="font-title text-title-md text-light-on-surface">
                    {foundApplicant.nama}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Program: {foundApplicant.jenjang}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Jadwal Tes / Interview: {foundApplicant.jadwalInterview}
                  </p>
                  <div className="mt-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      Status: {foundApplicant.status}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Data tidak ditemukan. Periksa kembali nomor pendaftaran Anda.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
