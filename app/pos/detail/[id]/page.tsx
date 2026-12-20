import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { all, one } from '@/lib/db';
import { angka, rp, tgl } from '@/lib/format';
import PosShell from '@/components/PosShell';
import DetailActions from '@/components/pos/DetailActions';

type Params = { params: Promise<{ id: string }> };

type DetailRow = {
  id: number;
  kode_transaksi: string;
  created_at: string;
  nama_pelanggan: string;
  no_hp: string | null;
  catatan: string | null;
  kasir: string | null;
  subtotal: string;
  diskon: string;
  ongkir: string;
  total: string;
  metode_bayar: string;
  status_bayar: string;
  jumlah_bayar: string;
  kembalian: string;
};

type ItemRow = {
  id: number;
  nama_layanan: string;
  satuan: string;
  harga: string;
  qty: string;
  subtotal: string;
};

export default async function DetailPage({ params }: Params) {
  const user = await getSession();
  if (!user) redirect('/pos/login');

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) redirect('/pos/riwayat');

  const trx = await one<DetailRow>(
    `SELECT t.*, u.nama AS kasir
     FROM transactions t
     LEFT JOIN users u ON u.id = t.user_id
     WHERE t.id = $1`,
    [id],
  );
  if (!trx) redirect('/pos/riwayat');

  const items = await all<ItemRow>(
    'SELECT * FROM transaction_items WHERE transaction_id = $1 ORDER BY id',
    [id],
  );
  const lunas = trx.status_bayar === 'lunas';

  return (
    <>
      <link rel="stylesheet" href="/pos/pos.css" />
      <PosShell user={user} title="Detail Transaksi" active="riwayat.php">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <Link href="/pos/riwayat" className="btn btn-sm btn-outline-secondary">
            <i className="bi bi-arrow-left me-1" />Kembali
          </Link>
          <Link href={`/pos/struk/${trx.id}`} target="_blank" className="btn btn-sm btn-primary">
            <i className="bi bi-printer me-1" />Cetak Struk
          </Link>
        </div>

        <div className="row g-3">
          <div className="col-lg-7">
            <div className="pos-panel p-3 mb-3">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="mb-1">{trx.kode_transaksi}</h5>
                  <small className="text-secondary">{tgl(trx.created_at)}</small>
                </div>
                <span className={`badge ${lunas ? 'bg-success' : 'bg-warning text-dark'} fs-6`}>
                  {lunas ? 'Lunas' : 'Belum Bayar'}
                </span>
              </div>

              <table className="table table-sm">
                <tbody>
                  <tr>
                    <td className="text-secondary" style={{ width: '35%' }}>
                      Pelanggan
                    </td>
                    <td>{trx.nama_pelanggan}</td>
                  </tr>
                  <tr>
                    <td className="text-secondary">No. HP</td>
                    <td>{trx.no_hp || '-'}</td>
                  </tr>
                  <tr>
                    <td className="text-secondary">Catatan</td>
                    <td>
                      <div style={{ whiteSpace: 'pre-line' }}>{trx.catatan || '-'}</div>
                    </td>
                  </tr>
                  <tr>
                    <td className="text-secondary">Kasir</td>
                    <td>{trx.kasir || '-'}</td>
                  </tr>
                </tbody>
              </table>

              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Layanan</th>
                      <th className="text-end">Harga</th>
                      <th className="text-center">Qty</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it) => (
                      <tr key={it.id}>
                        <td>{it.nama_layanan}</td>
                        <td className="text-end">
                          {rp(it.harga)}
                          <small className="text-secondary">/{it.satuan}</small>
                        </td>
                        <td className="text-center">{angka(it.qty, 2)}</td>
                        <td className="text-end">{rp(it.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="text-end text-secondary">
                        Subtotal
                      </td>
                      <td className="text-end">{rp(trx.subtotal)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="text-end text-secondary">
                        Diskon
                      </td>
                      <td className="text-end">-{rp(trx.diskon)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="text-end text-secondary">
                        Ongkir
                      </td>
                      <td className="text-end">{rp(trx.ongkir)}</td>
                    </tr>
                    <tr className="fw-bold">
                      <td colSpan={3} className="text-end">
                        Total
                      </td>
                      <td className="text-end">{rp(trx.total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <DetailActions
              id={trx.id}
              total={trx.total}
              statusBayar={trx.status_bayar}
              metodeBayar={trx.metode_bayar}
              jumlahBayar={trx.jumlah_bayar}
              kembalian={trx.kembalian}
              isOwner={user.role === 'owner'}
            />
          </div>
        </div>
      </PosShell>
    </>
  );
}
