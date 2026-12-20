import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { all } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import PosShell from '@/components/PosShell';
import Kasir from '@/components/pos/Kasir';
import type { Layanan, OrderSiap } from '@/components/pos/types';

export default async function PosIndexPage() {
  const user = await getSession();
  if (!user) redirect('/pos/login');

  const services = await all<Layanan>(
    'SELECT id, kode, nama, kategori, harga, satuan FROM services WHERE is_active = TRUE ORDER BY urutan, id',
  );
  const orders = await all<OrderSiap>(
    `SELECT o.id, o.kode_order, o.nama, o.no_hp, o.alamat, o.catatan, o.berat,
            s.id AS service_id, s.nama AS nama_layanan, s.satuan
     FROM orders o
     LEFT JOIN services s ON s.id = o.layanan_id
     WHERE o.status = 'dikonfirmasi'
       AND NOT EXISTS (SELECT 1 FROM transactions t WHERE t.order_id = o.id)
     ORDER BY o.created_at ASC`,
  );
  const s = await getSettings();

  return (
    <>
      <link rel="stylesheet" href="/pos/pos.css" />
      <PosShell user={user} title="Kasir" active="index.php">
        <Kasir
          services={services}
          kategori={[...new Set(services.map((svc) => svc.kategori))]}
          orders={orders}
          setting={{
            nama_toko: s.nama_toko || 'Maxi Laundry',
            nama_bank: s.nama_bank || '',
            no_rekening: s.no_rekening || '',
            nama_rekening: s.nama_rekening || '',
          }}
        />
      </PosShell>
    </>
  );
}
