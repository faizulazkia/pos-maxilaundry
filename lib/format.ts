const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function rp(value: unknown): string {
  return 'Rp' + new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function angka(value: unknown, dec = 0): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(Number(value) || 0);
}

export function tgl(value: unknown, denganJam = true): string {
  if (!value) return '-';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return '-';
  const jakarta = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const out = `${jakarta.getUTCDate()} ${BULAN[jakarta.getUTCMonth()]} ${jakarta.getUTCFullYear()}`;
  return denganJam
    ? `${out}, ${String(jakarta.getUTCHours()).padStart(2, '0')}:${String(jakarta.getUTCMinutes()).padStart(2, '0')} WIB`
    : out;
}

export function statusPesanan(status: string): { label: string; kelas: string } {
  const map: Record<string, { label: string; kelas: string }> = {
    baru: { label: 'Pesanan Baru', kelas: 'bg-primary' },
    dihubungi: { label: 'Sudah Dihubungi', kelas: 'bg-info text-dark' },
    dikonfirmasi: { label: 'Dikonfirmasi', kelas: 'bg-success' },
    selesai: { label: 'Selesai', kelas: 'bg-dark' },
    dibatalkan: { label: 'Dibatalkan', kelas: 'bg-secondary' },
  };
  return map[status] ?? { label: status, kelas: 'bg-secondary' };
}

export function waNomor(input: string): string {
  let no = input.replace(/\D/g, '');
  if (no.startsWith('0')) no = '62' + no.slice(1);
  if (no.startsWith('8')) no = '62' + no;
  return no;
}

export function waLink(no: string, pesan = ''): string {
  const url = `https://wa.me/${waNomor(no)}`;
  return pesan ? `${url}?text=${encodeURIComponent(pesan)}` : url;
}

export function excerpt(text: string | null | undefined, limit = 120): string {
  const clean = String(text ?? '').replace(/<[^>]*>/g, '').trim();
  return clean.length <= limit ? clean : clean.slice(0, limit) + '...';
}

export function satuanDesimal(satuan: string): boolean {
  return satuan.toLowerCase() === 'kg';
}

export function kodeDenganPrefix(prefix: string, last: string | null): string {
  const next = last ? Number(last.split('-').pop()) + 1 : 1;
  return `${prefix}-${String(next).padStart(4, '0')}`;
}
