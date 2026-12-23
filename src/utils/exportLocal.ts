function escapeCsvCell(value: string | number | undefined | null): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerLocalDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: (string | number | undefined | null)[][]
): void {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  // UTF-8 BOM ensures Excel renders Indonesian punctuation/characters cleanly
  const bomContent = `\uFEFF${csvLines.join('\r\n')}`;
  const safeName = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  triggerLocalDownload(safeName, bomContent, 'text/csv;charset=utf-8;');
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const safeName = filename.endsWith('.json') ? filename : `${filename}.json`;
  triggerLocalDownload(
    safeName,
    JSON.stringify(data, null, 2),
    'application/json;charset=utf-8;'
  );
}

export function downloadKwitansiHtml(params: {
  noInvoice: string;
  santriNama: string;
  kelas: string;
  jenisTagihan: string;
  nominal: number;
  tanggal: string;
  status: string;
}): void {
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Kwitansi ${params.noInvoice} — SIAP-Padu Misbahunnur</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f4f7f5; color: #191d19; padding: 32px; }
    .card { max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #dce3dd; border-radius: 12px; padding: 28px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0e5a36; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 12px; font-weight: 700; color: #0e5a36; letter-spacing: 0.5px; }
    .title { font-size: 20px; font-weight: 700; margin: 4px 0 0; }
    .badge { background: #dcf5e7; color: #0b462b; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    td { padding: 10px 0; border-bottom: 1px solid #ecefe9; font-size: 14px; }
    td:last-child { text-align: right; font-weight: 600; }
    .total td { border-top: 2px solid #dce3dd; border-bottom: none; font-size: 16px; font-weight: 700; color: #0e5a36; padding-top: 14px; }
    .foot { margin-top: 24px; font-size: 12px; color: #404942; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="card">
    <div class="head">
      <div>
        <div class="brand">PESANTREN TAHFIZH AL-QUR'AN MISBAHUNNUR</div>
        <div class="title">Kwitansi Pembayaran Resmi</div>
      </div>
      <span class="badge">${params.status}</span>
    </div>
    <table>
      <tr><td>Nomor Invoice</td><td>${params.noInvoice}</td></tr>
      <tr><td>Nama Santri</td><td>${params.santriNama} (${params.kelas})</td></tr>
      <tr><td>Keterangan Pembayaran</td><td>${params.jenisTagihan}</td></tr>
      <tr><td>Tanggal</td><td>${params.tanggal}</td></tr>
      <tr class="total"><td>Total Nominal</td><td>Rp ${params.nominal.toLocaleString('id-ID')}</td></tr>
    </table>
    <div class="foot">
      <span>Dicetak melalui SIAP-Padu Misbahunnur</span>
      <span>Bendahara Pesantren</span>
    </div>
  </div>
</body>
</html>`;
  triggerLocalDownload(
    `Kwitansi_${params.noInvoice}.html`,
    html,
    'text/html;charset=utf-8;'
  );
}
