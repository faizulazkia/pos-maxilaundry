import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { all, one } from '@/lib/db';
import { angka, rp, tgl } from '@/lib/format';
import PosShell from '@/components/PosShell';
import LaporanActions from '@/components/pos/LaporanActions';

type Search = { dari?: string; sampai?: string };
type Props = { searchParams: Promise<Search> };

type Ringkas = { jml: number; omzet: string; lunas: string; belum: string; diskon: string };
type PerMetode = { metode_bayar: string; jml: number; total: string };
type PerHari = { tgl: string; jml: number; lunas: string; belum: string };
type PerKategori = { kategori: string; qty: string; total: string };
type TopLayanan = { nama_layanan: string; qty: string; total: string };

const METODE: Record<string, string> = { tunai: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };

function tanggalWib(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const ambil = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${ambil('year')}-${ambil('month')}-${ambil('day')}`;
}

function geserHari(dasar: string, hari: number): string {
  const d = new Date(`${dasar}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + hari);
  return d.toISOString().slice(0, 10);
}

function tglValid(v: unknown): string | null {
  const s = String(v ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return s;
}

export default async function LaporanPage({ searchParams }: Props) {
  const user = await getSession();
  if (!user) redirect('/pos/login');

  const sp = await searchParams;
  const hariIni = tanggalWib();
  let dari = tglValid(sp.dari) || hariIni;
  let sampai = tglValid(sp.sampai) || hariIni;
  if (dari > sampai) [dari, sampai] = [sampai, dari];
  const p = [dari, sampai];
  const rentang = `(created_at AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1::date AND $2::date`;

  const ringkas = await one<Ringkas>(
    `SELECT COUNT(*)::int AS jml,
            COALESCE(SUM(total), 0) AS omzet,
            COALESCE(SUM(CASE WHEN status_bayar = 'lunas' THEN total ELSE 0 END), 0) AS lunas,
            COALESCE(SUM(CASE WHEN status_bayar = 'belum_bayar' THEN total ELSE 0 END), 0) AS belum,
            COALESCE(SUM(diskon), 0) AS diskon
     FROM transactions
     WHERE ${rentang}`,
    p,
  );
  const perMetode = await all<PerMetode>(
    `SELECT metode_bayar, COUNT(*)::int AS jml, COALESCE(SUM(total), 0) AS total
     FROM transactions
     WHERE ${rentang}
     GROUP BY metode_bayar ORDER BY total DESC`,
    p,
  );
  const perHari = await all<PerHari>(
    `SELECT (created_at AT TIME ZONE 'Asia/Jakarta')::date::text AS tgl,
            COUNT(*)::int AS jml,
            COALESCE(SUM(CASE WHEN status_bayar = 'lunas' THEN total ELSE 0 END), 0) AS lunas,
            COALESCE(SUM(CASE WHEN status_bayar = 'belum_bayar' THEN total ELSE 0 END), 0) AS belum
     FROM transactions
     WHERE ${rentang}
     GROUP BY (created_at AT TIME ZONE 'Asia/Jakarta')::date ORDER BY 1 ASC`,
    p,
  );
  const perKategori = await all<PerKategori>(
    `SELECT COALESCE(s.kategori, 'Lainnya') AS kategori,
            COALESCE(SUM(ti.qty), 0) AS qty,
            COALESCE(SUM(ti.subtotal), 0) AS total
     FROM transaction_items ti
     JOIN transactions t ON t.id = ti.transaction_id
     LEFT JOIN services s ON s.id = ti.service_id
     WHERE (t.created_at AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1::date AND $2::date
     GROUP BY COALESCE(s.kategori, 'Lainnya') ORDER BY total DESC`,
    p,
  );
  const topLayanan = await all<TopLayanan>(
    `SELECT ti.nama_layanan, SUM(ti.qty) AS qty, SUM(ti.subtotal) AS total
     FROM transaction_items ti
     JOIN transactions t ON t.id = ti.transaction_id
     WHERE (t.created_at AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1::date AND $2::date
     GROUP BY ti.nama_layanan ORDER BY qty DESC LIMIT 8`,
    p,
  );

  const jmlTrx = ringkas?.jml ?? 0;
  const lunas = Number(ringkas?.lunas ?? 0);
  const belum = Number(ringkas?.belum ?? 0);
  const rata = jmlTrx > 0 ? lunas / jmlTrx : 0;
  const puncak = Math.max(1, ...perHari.map((h) => Number(h.lunas) + Number(h.belum)));

  return (
    <>
      <link rel="stylesheet" href="/pos/pos.css" />
      <PosShell user={user} title="Laporan Pendapatan" active="laporan.php">
        <div className="pos-panel p-3 mb-3">
          <form method="get" className="row g-2 align-items-end">
            <div className="col-6 col-md-3">
              <label className="form-label small mb-1">Dari tanggal</label>
              <input type="date" name="dari" className="form-control form-control-sm" defaultValue={dari} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small mb-1">Sampai tanggal</label>
              <input type="date" name="sampai" className="form-control form-control-sm" defaultValue={sampai} />
            </div>
            <div className="col-md-6 d-flex flex-wrap gap-2">
              <button type="submit" className="btn btn-primary btn-sm">
                <i className="bi bi-funnel me-1" />Tampilkan
              </button>
              <Link href={`/pos/laporan?dari=${hariIni}&sampai=${hariIni}`} className="btn btn-outline-secondary btn-sm">
                Hari ini
              </Link>
              <Link
                href={`/pos/laporan?dari=${geserHari(hariIni, -6)}&sampai=${hariIni}`}
                className="btn btn-outline-secondary btn-sm"
              >
                7 hari
              </Link>
              <Link
                href={`/pos/laporan?dari=${hariIni.slice(0, 7)}-01&sampai=${hariIni}`}
                className="btn btn-outline-secondary btn-sm"
              >
                Bulan ini
              </Link>
            </div>
          </form>
          <LaporanActions dari={dari} sampai={sampai} />
        </div>

        <div className="row g-3 mb-3">
          <div className="col-6 col-lg-3">
            <div className="pos-panel laporan-kartu p-3">
              <div className="nilai">{angka(jmlTrx)}</div>
              <div className="label">Jumlah transaksi</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="pos-panel laporan-kartu p-3">
              <div className="nilai text-success">{rp(lunas)}</div>
              <div className="label">Pendapatan lunas</div>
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
              <div className="nilai">{rp(rata)}</div>
              <div className="label">Rata-rata / transaksi</div>
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-lg-8">
            <div className="pos-panel p-3 mb-3">
              <h6 className="mb-3">
                <i className="bi bi-graph-up me-1" />Pendapatan Harian
              </h6>
              {perHari.length === 0 ? (
                <p className="text-secondary text-center py-4 mb-0">Belum ada transaksi pada periode ini.</p>
              ) : (
                <div className="d-flex align-items-end gap-1" style={{ height: 200 }}>
                  {perHari.map((h) => {
                    const l = Number(h.lunas) / puncak;
                    const b = Number(h.belum) / puncak;
                    return (
                      <div
                        key={h.tgl}
                        className="flex-grow-1 d-flex flex-column justify-content-end text-center"
                        style={{ height: '100%' }}
                        title={`${h.tgl}: ${rp(h.lunas)} lunas`}
                      >
                        <div style={{ height: `${Math.max(0, l) * 100}%`, background: '#16a34a' }} />
                        <div style={{ height: `${Math.max(0, b) * 100}%`, background: '#f59e0b' }} />
                        <small className="text-secondary" style={{ fontSize: 10 }}>
                          {h.tgl.slice(5)}
                        </small>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pos-panel">
              <div className="pos-panel-head">Rekap per Hari</div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th className="text-end">Transaksi</th>
                      <th className="text-end">Lunas</th>
                      <th className="text-end">Belum Bayar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perHari.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center text-secondary py-4">
                          Tidak ada data.
                        </td>
                      </tr>
                    )}
                    {perHari.map((h) => (
                      <tr key={h.tgl}>
                        <td>{tgl(h.tgl, false)}</td>
                        <td className="text-end">{angka(h.jml)}</td>
                        <td className="text-end text-success">{rp(h.lunas)}</td>
                        <td className="text-end text-warning">{rp(h.belum)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="pos-panel p-3 mb-3">
              <h6 className="mb-3">
                <i className="bi bi-wallet2 me-1" />Per Metode Bayar
              </h6>
              {perMetode.length === 0 && <p className="text-secondary small mb-0">Tidak ada data.</p>}
              {perMetode.map((m) => (
                <div className="total-row" key={m.metode_bayar}>
                  <span>
                    {METODE[m.metode_bayar] || m.metode_bayar}{' '}
                    <small className="text-secondary">({angka(m.jml)}x)</small>
                  </span>
                  <span className="fw-semibold">{rp(m.total)}</span>
                </div>
              ))}
            </div>

            <div className="pos-panel p-3 mb-3">
              <h6 className="mb-3">
                <i className="bi bi-tags me-1" />Per Kategori
              </h6>
              {perKategori.length === 0 && <p className="text-secondary small mb-0">Tidak ada data.</p>}
              {perKategori.map((k) => (
                <div className="total-row" key={k.kategori}>
                  <span>
                    {k.kategori} <small className="text-secondary">({angka(k.qty, 2)})</small>
                  </span>
                  <span className="fw-semibold">{rp(k.total)}</span>
                </div>
              ))}
            </div>

            <div className="pos-panel p-3">
              <h6 className="mb-3">
                <i className="bi bi-star me-1" />Layanan Terlaris
              </h6>
              {topLayanan.length === 0 && <p className="text-secondary small mb-0">Tidak ada data.</p>}
              <ol className="small mb-0 ps-3">
                {topLayanan.map((t) => (
                  <li key={t.nama_layanan} className="mb-1">
                    {t.nama_layanan} <span className="text-secondary">({angka(t.qty, 2)})</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </PosShell>
    </>
  );
}
