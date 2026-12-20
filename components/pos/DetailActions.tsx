'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { rp } from '@/lib/format';

type Props = {
  id: number;
  total: string;
  statusBayar: string;
  metodeBayar: string;
  jumlahBayar: string;
  kembalian: string;
  isOwner: boolean;
};

export default function DetailActions({
  id,
  total,
  statusBayar,
  metodeBayar,
  jumlahBayar,
  kembalian,
  isOwner,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(statusBayar);
  const [metode, setMetode] = useState(metodeBayar);
  const [bayar, setBayar] = useState(String(Number(jumlahBayar)));
  const [kembali, setKembali] = useState(kembalian);
  const [pesan, setPesan] = useState<{ teks: string; sukses: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  async function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setPesan(null);
    try {
      const res = await fetch(`/api/pos/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status_bayar: status, metode_bayar: metode, jumlah_bayar: bayar }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        pesan?: string;
        status_bayar?: string;
        metode_bayar?: string;
        jumlah_bayar?: number;
        kembalian?: number;
      };
      if (!res.ok || !data.ok) {
        setPesan({ teks: data.pesan || 'Gagal menyimpan pembayaran.', sukses: false });
        return;
      }
      if (data.status_bayar) setStatus(data.status_bayar);
      if (data.metode_bayar) setMetode(data.metode_bayar);
      if (typeof data.jumlah_bayar === 'number') setBayar(String(data.jumlah_bayar));
      if (typeof data.kembalian === 'number') setKembali(String(data.kembalian));
      setPesan({ teks: 'Pembayaran diperbarui.', sukses: true });
      router.refresh();
    } catch {
      setPesan({ teks: 'Gagal menyimpan pembayaran.', sukses: false });
    } finally {
      setLoading(false);
    }
  }

  async function hapus() {
    if (!window.confirm('Hapus transaksi ini?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/pos/transactions/${id}`, { method: 'DELETE' });
      const data = (await res.json()) as { ok: boolean; pesan?: string };
      if (!res.ok || !data.ok) {
        setPesan({ teks: data.pesan || 'Gagal menghapus transaksi.', sukses: false });
        return;
      }
      router.push('/pos/riwayat');
      router.refresh();
    } catch {
      setPesan({ teks: 'Gagal menghapus transaksi.', sukses: false });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pos-panel p-3">
      <h6 className="mb-3">
        <i className="bi bi-cash-coin me-1" />Pembayaran
      </h6>
      {pesan && (
        <div className={`alert ${pesan.sukses ? 'alert-success' : 'alert-danger'} py-1 px-2 small`}>
          {pesan.teks}
        </div>
      )}
      <form onSubmit={simpan} className="row g-2">
        <div className="col-6">
          <label className="form-label small mb-1">Status</label>
          <select className="form-select form-select-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="lunas">Lunas</option>
            <option value="belum_bayar">Belum Bayar</option>
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small mb-1">Metode</label>
          <select className="form-select form-select-sm" value={metode} onChange={(e) => setMetode(e.target.value)}>
            <option value="tunai">Tunai</option>
            <option value="transfer">Transfer</option>
            <option value="qris">QRIS</option>
          </select>
        </div>
        <div className="col-12">
          <label className="form-label small mb-1">Jumlah Bayar (Rp)</label>
          <input
            type="text"
            inputMode="numeric"
            className="form-control form-control-sm"
            value={bayar}
            onChange={(e) => setBayar(e.target.value)}
          />
        </div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary btn-sm w-100" disabled={loading}>
            <i className="bi bi-check-lg me-1" />Simpan Pembayaran
          </button>
        </div>
      </form>

      <hr />
      <div className="total-row">
        <span className="text-secondary">Total tagihan</span>
        <span className="fw-bold">{rp(total)}</span>
      </div>
      <div className="total-row">
        <span className="text-secondary">Jumlah bayar</span>
        <span>{rp(bayar)}</span>
      </div>
      <div className="total-row">
        <span className="text-secondary">Kembalian</span>
        <span>{rp(kembali)}</span>
      </div>

      {isOwner && (
        <>
          <hr />
          <button type="button" className="btn btn-outline-danger btn-sm w-100" onClick={hapus} disabled={loading}>
            <i className="bi bi-trash me-1" />Hapus Transaksi
          </button>
        </>
      )}
    </div>
  );
}
