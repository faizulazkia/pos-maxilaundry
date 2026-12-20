import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { all, one } from '@/lib/db';
import { angka, rp, tgl } from '@/lib/format';
import PosShell from '@/components/PosShell';

type Search = {
  dari?: string;
  sampai?: string;
  status?: string;
  metode?: string;
  cari?: string;
  hal?: string;
};

type Props = { searchParams: Promise<Search> };

type TrxRow = {
  id: number;
  kode_transaksi: string;
  created_at: string;
  nama_pelanggan: string;
  no_hp: string | null;
  total: string;
  metode_bayar: string;
  status_bayar: string;
  kasir: string | null;
};

type Ringkas = { jml: number; lunas: string; belum: string };

const METODE: Record<string, string> = { tunai: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };

function tglParam(v: unknown): string | null {
  const s = String(v ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export default async function RiwayatPage({ searchParams }: Props) {
  const user = await getSession();
  if (!user) redirect('/pos/login');

  const sp = await searchParams;
  const dari = tglParam(sp.dari);
  const sampai = tglParam(sp.sampai);
  const status = sp.status === 'lunas' || sp.status === 'belum_bayar' ? sp.status : '';
  const metode = sp.metode && METODE[sp.metode] ? sp.metode : '';
  const cari = String(sp.cari ?? '').trim();
  const halDiminta = Math.max(1, Math.floor(Number(sp.hal)) || 1);

  const where: string[] = [];
  const params: unknown[] = [];
  if (dari) {
    params.push(dari);
    where.push(`(t.created_at AT TIME ZONE 'Asia/Jakarta')::date >= $${params.length}`);
  }
  if (sampai) {
    params.push(sampai);
    where.push(`(t.created_at AT TIME ZONE 'Asia/Jakarta')::date <= $${params.length}`);
  }
  if (status) {
    params.push(status);
    where.push(`t.status_bayar = $${params.length}`);
  }
  if (metode) {
    params.push(metode);
    where.push(`t.metode_bayar = $${params.length}`);
  }
  if (cari !== '') {
    const like = `%${cari}%`;
    params.push(like, like, like);
    const n = params.length;
    where.push(`(t.kode_transaksi LIKE $${n - 2} OR t.nama_pelanggan LIKE $${n - 1} OR t.no_hp LIKE $${n})`);
  }
  const sqlWhere = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const ringkas = await one<Ringkas>(
    `SELECT COUNT(*)::int AS jml,
            COALESCE(SUM(CASE WHEN t.status_bayar = 'lunas' THEN t.total ELSE 0 END), 0) AS lunas,
            COALESCE(SUM(CASE WHEN t.status_bayar = 'belum_bayar' THEN t.total ELSE 0 END), 0) AS belum
     FROM transactions t ${sqlWhere}`,
    params,
  );

  const perHal = 20;
  const jumlah = ringkas?.jml ?? 0;
  const halaman = Math.max(1, Math.ceil(jumlah / perHal));
  const hal = Math.min(halDiminta, halaman);
  const offset = (hal - 1) * perHal;

  const list = await all<TrxRow>(
    `SELECT t.id, t.kode_transaksi, t.created_at, t.nama_pelanggan, t.no_hp, t.total,
            t.metode_bayar, t.status_bayar, u.nama AS kasir
     FROM transactions t
     LEFT JOIN users u ON u.id = t.user_id
     ${sqlWhere}
     ORDER BY t.created_at DESC, t.id DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, perHal, offset],
  );

  function hrefHal(n: number): string {
    const p = new URLSearchParams();
    if (dari) p.set('dari', dari);
    if (sampai) p.set('sampai', sampai);
    if (status) p.set('status', status);
    if (metode) p.set('metode', metode);
    if (cari) p.set('cari', cari);
    p.set('hal', String(n));
    return `/pos/riwayat?${p.toString()}`;
  }

  const lunas = Number(ringkas?.lunas ?? 0);
  const belum = Number(ringkas?.belum ?? 0);
  const halamanMulai = Math.max(1, hal - 2);
  const halamanAkhir = Math.min(halaman, hal + 2);
  const daftarHalaman: number[] = [];
  for (let p = halamanMulai; p <= halamanAkhir; p++) daftarHalaman.push(p);

  return (
    <>
      <link rel="stylesheet" href="/pos/pos.css" />
      <PosShell user={user} title="Riwayat Transaksi" active="riwayat.php">
        <div className="row g-3 mb-3">
          <div className="col-6 col-lg-3">
            <div className="pos-panel laporan-kartu p-3">
              <div className="nilai">{angka(jumlah)}</div>
              <div className="label">Transaksi ditemukan</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="pos-panel laporan-kartu p-3">
              <div className="nilai text-success">{rp(lunas)}</div>
              <div className="label">Total lunas</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="pos-panel laporan-kartu p-3">
              <div className="nilai text-warning">{rp(belum)}</div>
              <div className="label">Belum dibayar</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="pos-panel laporan-kartu p-3">
              <div className="nilai">{rp(jumlah ? (lunas + belum) / jumlah : 0)}</div>
              <div className="label">Rata-rata / transaksi</div>
            </div>
          </div>
        </div>

        <div className="pos-panel p-3 mb-3">
          <form method="get" className="row g-2 align-items-end">
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1">Dari tanggal</label>
              <input type="date" name="dari" className="form-control form-control-sm" defaultValue={dari ?? ''} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1">Sampai tanggal</label>
              <input type="date" name="sampai" className="form-control form-control-sm" defaultValue={sampai ?? ''} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1">Status</label>
              <select name="status" className="form-select form-select-sm" defaultValue={status}>
                <option value="">Semua</option>
                <option value="lunas">Lunas</option>
                <option value="belum_bayar">Belum Bayar</option>
              </select>
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1">Metode</label>
              <select name="metode" className="form-select form-select-sm" defaultValue={metode}>
                <option value="">Semua</option>
                <option value="tunai">Tunai</option>
                <option value="transfer">Transfer</option>
                <option value="qris">QRIS</option>
              </select>
            </div>
            <div className="col-8 col-md-2">
              <label className="form-label small mb-1">Cari</label>
              <input
                type="text"
                name="cari"
                className="form-control form-control-sm"
                defaultValue={cari}
                placeholder="Kode / nama / HP"
              />
            </div>
            <div className="col-4 col-md-2 d-flex gap-1">
              <button type="submit" className="btn btn-primary btn-sm flex-grow-1">
                <i className="bi bi-search" />
              </button>
              <Link href="/pos/riwayat" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-arrow-counterclockwise" />
              </Link>
            </div>
          </form>
        </div>

        <div className="pos-panel">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Waktu</th>
                  <th>Pelanggan</th>
                  <th className="text-end">Total</th>
                  <th>Metode</th>
                  <th>Status</th>
                  <th>Kasir</th>
                  <th className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-secondary py-4">
                      Belum ada transaksi yang cocok.
                    </td>
                  </tr>
                )}
                {list.map((t) => {
                  const lunasTrx = t.status_bayar === 'lunas';
                  return (
                    <tr key={t.id}>
                      <td className="fw-semibold small">{t.kode_transaksi}</td>
                      <td className="small text-secondary">{tgl(t.created_at)}</td>
                      <td>
                        {t.nama_pelanggan}
                        {t.no_hp && <small className="d-block text-secondary">{t.no_hp}</small>}
                      </td>
                      <td className="text-end fw-semibold">{rp(t.total)}</td>
                      <td className="small">{METODE[t.metode_bayar] || t.metode_bayar}</td>
                      <td>
                        <span className={`badge ${lunasTrx ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {lunasTrx ? 'Lunas' : 'Belum Bayar'}
                        </span>
                      </td>
                      <td className="small text-secondary">{t.kasir || '-'}</td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <Link
                            href={`/pos/detail/${t.id}`}
                            className="btn btn-outline-primary"
                            title="Detail"
                          >
                            <i className="bi bi-eye" />
                          </Link>
                          <Link
                            href={`/pos/struk/${t.id}`}
                            target="_blank"
                            className="btn btn-outline-secondary"
                            title="Struk"
                          >
                            <i className="bi bi-printer" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {halaman > 1 && (
          <nav className="mt-3">
            <ul className="pagination pagination-sm justify-content-center mb-0">
              <li className={`page-item${hal <= 1 ? ' disabled' : ''}`}>
                <Link className="page-link" href={hrefHal(Math.max(1, hal - 1))}>
                  &laquo;
                </Link>
              </li>
              {daftarHalaman.map((p) => (
                <li key={p} className={`page-item${p === hal ? ' active' : ''}`}>
                  <Link className="page-link" href={hrefHal(p)}>
                    {p}
                  </Link>
                </li>
              ))}
              <li className={`page-item${hal >= halaman ? ' disabled' : ''}`}>
                <Link className="page-link" href={hrefHal(Math.min(halaman, hal + 1))}>
                  &raquo;
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </PosShell>
    </>
  );
}
