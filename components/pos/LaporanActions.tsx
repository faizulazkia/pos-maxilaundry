'use client';

import { useEffect } from 'react';

type Props = {
  dari: string;
  sampai: string;
};

export default function LaporanActions({ dari, sampai }: Props) {
  function cetakRekap() {
    window.print();
  }

  function eksporCsv() {
    const url = `/api/pos/laporan/export?dari=${encodeURIComponent(dari)}&sampai=${encodeURIComponent(
      sampai,
    )}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-penjualan-${dari}_sampai_${sampai}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  useEffect(() => {
    // Handle print media: after window.print() dialog closes, no cleanup needed.
  }, []);

  return (
    <div className="d-flex justify-content-end gap-2 mb-3">
      <button
        type="button"
        className="btn btn-outline-primary btn-sm"
        onClick={cetakRekap}
      >
        <i className="bi bi-printer me-1" />Cetak Rekap
      </button>
      <button
        type="button"
        className="btn btn-outline-success btn-sm"
        onClick={eksporCsv}
      >
        <i className="bi bi-download me-1" />Ekspor CSV
      </button>
    </div>
  );
}
