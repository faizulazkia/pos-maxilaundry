import Link from 'next/link';
import type { SessionUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

type Props = {
  user: SessionUser;
  title: string;
  active?: string;
  children: React.ReactNode;
};

const MENU = [
  { href: '/pos', key: 'index.php', label: 'Kasir', icon: 'bi-cart-check' },
  { href: '/pos/riwayat', key: 'riwayat.php', label: 'Riwayat Transaksi', icon: 'bi-clock-history' },
  { href: '/pos/laporan', key: 'laporan.php', label: 'Laporan', icon: 'bi-graph-up' },
];

export default async function PosShell({ user, title, active = '', children }: Props) {
  const s = await getSettings();
  const nama = s.nama_toko || 'Maxi Laundry';

  return (
    <>
      <aside className="sidebar" id="sidebar">
        <div className="sidebar-head">
          <Link className="d-flex align-items-center gap-2 text-white text-decoration-none fw-bold" href="/pos">
            <img src="/logo.png" alt="Logo" className="brand-logo" width={38} height={38} />
            <span className="adm-brand">{nama}</span>
          </Link>
        </div>
        <ul className="sidebar-menu list-unstyled">
          {MENU.map((m) => (
            <li key={m.key}>
              <Link className={active === m.key ? 'active' : ''} href={m.href}>
                <i className={`bi ${m.icon}`} />
                <span>{m.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="sidebar-foot">
          <Link className="btn btn-light btn-sm w-100" href="/api/auth/logout">
            <i className="bi bi-box-arrow-left me-1" />Keluar
          </Link>
        </div>
      </aside>

      <div className="adm-body">
        <header className="adm-topbar">
          <button className="btn btn-outline-secondary d-lg-none" id="btnSidebar" type="button">
            <i className="bi bi-list" />
          </button>
          <h1 className="fs-5 fw-bold mb-0">{title}</h1>
          <div className="ms-auto d-flex align-items-center gap-3">
            <span className="text-secondary small d-none d-sm-inline">Kasir: {user.nama}</span>
          </div>
        </header>
        <main className="adm-content">{children}</main>
      </div>
    </>
  );
}
