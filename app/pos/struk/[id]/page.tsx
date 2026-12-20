import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { all, one } from '@/lib/db';
import { angka, rp, tgl } from '@/lib/format';
import { getSettings } from '@/lib/settings';
import PosShell from '@/components/PosShell';
import StrukActions from '@/components/pos/StrukActions';

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ baru?: string }> };

type StrukRow = {
  id: number;
  kode_transaksi: string;
  created_at: string;
  nama_pelanggan: string;
  no_hp: string | null;
  catatan: string | null;
  subtotal: string;
  diskon: string;
  ongkir: string;
  total: string;
  metode_bayar: string;
  jumlah_bayar: string;
  kembalian: string;
  status_bayar: string;
  kasir: string | null;
  kode_order: string | null;
};

type ItemRow = {
  id: number;
  nama_layanan: string;
  satuan: string;
  harga: string;
  qty: string;
  subtotal: string;
};

const METODE: Record<string, string> = { tunai: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };

function capWib(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const ambil = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${ambil('day')}/${ambil('month')}/${ambil('year')} ${ambil('hour')}:${ambil('minute')} WIB`;
}

export default async function StrukPage({ params, searchParams }: Params) {
  const user = await getSession();
  if (!user) redirect('/pos/login');

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const trx = await one<StrukRow>(
    `SELECT t.*, u.nama AS kasir, o.kode_order
     FROM transactions t
     LEFT JOIN users u ON u.id = t.user_id
     LEFT JOIN orders o ON o.id = t.order_id
     WHERE t.id = $1`,
    [id],
  );
  if (!trx) notFound();

  const items = await all<ItemRow>(
    'SELECT * FROM transaction_items WHERE transaction_id = $1 ORDER BY id',
    [id],
  );
  const s = await getSettings();
  const namaToko = s.nama_toko || 'Maxi Laundry';
  const alamat = (s.alamat || '').replace(/\|/g, ' ');
  const wa = s.no_whatsapp || '';
  const footer = s.struk_footer || 'Terima kasih telah menggunakan layanan kami.';
  const baru = (await searchParams).baru === '1';

  return (
    <>
      <link rel="stylesheet" href="/pos/pos.css" />
      <style>{`
        @page { size: 80mm auto; margin: 0; }
        @media print {
          .sidebar, .adm-topbar, .no-print { display: none !important; }
          .adm-body { margin-left: 0 !important; min-height: auto !important; }
          .adm-content { padding: 0 !important; }
          .struk-area { padding: 0 !important; }
          .struk { box-shadow: none !important; }
        }
      `}</style>
      <PosShell user={user} title={`Struk ${trx.kode_transaksi}`} active="index.php">
        <StrukActions id={trx.id} baru={baru} />
        <div className="struk-area">
          <div className="struk">
            <h1>{namaToko}</h1>
            <div className="sub">
              {alamat}
              <br />
              WhatsApp: {wa}
            </div>
            <hr />
            <table>
              <tbody>
                <tr>
                  <td>No</td>
                  <td className="r">{trx.kode_transaksi}</td>
                </tr>
                <tr>
                  <td>Tanggal</td>
                  <td className="r">{tgl(trx.created_at)}</td>
                </tr>
                <tr>
                  <td>Kasir</td>
                  <td className="r">{trx.kasir || '-'}</td>
                </tr>
                <tr>
                  <td>Pelanggan</td>
                  <td className="r">{trx.nama_pelanggan}</td>
                </tr>
                {trx.no_hp && (
                  <tr>
                    <td>HP</td>
                    <td className="r">{trx.no_hp}</td>
                  </tr>
                )}
                {trx.kode_order && (
                  <tr>
                    <td>Pesanan</td>
                    <td className="r">{trx.kode_order}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <hr />
            <table>
              <tbody>
                {items.map((it) => (
                  <FragmentItem key={it.id} item={it} />
                ))}
              </tbody>
            </table>
            <hr />
            <table>
              <tbody>
                <tr>
                  <td>Subtotal</td>
                  <td className="r">{rp(trx.subtotal)}</td>
                </tr>
                {Number(trx.diskon) > 0 && (
                  <tr>
                    <td>Diskon</td>
                    <td className="r">-{rp(trx.diskon)}</td>
                  </tr>
                )}
                {Number(trx.ongkir) > 0 && (
                  <tr>
                    <td>Ongkir</td>
                    <td className="r">{rp(trx.ongkir)}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="grand" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>TOTAL</span>
              <span>{rp(trx.total)}</span>
            </div>
            <table style={{ marginTop: 6 }}>
              <tbody>
                <tr>
                  <td>Bayar ({METODE[trx.metode_bayar] || trx.metode_bayar})</td>
                  <td className="r">{rp(trx.jumlah_bayar)}</td>
                </tr>
                <tr>
                  <td>Kembalian</td>
                  <td className="r">{rp(trx.kembalian)}</td>
                </tr>
                <tr>
                  <td>Status</td>
                  <td className="r">{trx.status_bayar === 'lunas' ? 'LUNAS' : 'BELUM BAYAR'}</td>
                </tr>
              </tbody>
            </table>
            {trx.catatan && (
              <>
                <hr />
                <div style={{ fontSize: 11 }}>Catatan: {trx.catatan}</div>
              </>
            )}
            <hr />
            <div className="foot">
              <div style={{ whiteSpace: 'pre-line' }}>{footer}</div>
              <br />
              {capWib()}
            </div>
          </div>
        </div>
      </PosShell>
    </>
  );
}

function FragmentItem({ item }: { item: ItemRow }) {
  return (
    <>
      <tr>
        <td colSpan={2} className="b">
          {item.nama_layanan}
        </td>
      </tr>
      <tr>
        <td>
          {angka(item.qty, 2)} {item.satuan} x {rp(item.harga)}
        </td>
        <td className="r">{rp(item.subtotal)}</td>
      </tr>
    </>
  );
}
