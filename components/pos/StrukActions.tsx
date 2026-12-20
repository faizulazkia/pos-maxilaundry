'use client';

import Link from 'next/link';
import { useEffect } from 'react';

type Props = { id: number; baru: boolean };

export default function StrukActions({ id, baru }: Props) {
  useEffect(() => {
    if (!baru) return;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [baru]);

  return (
    <>
      {baru && (
        <div className="container no-print mb-3" style={{ maxWidth: 420 }}>
          <div className="alert alert-success text-center mb-0">
            <i className="bi bi-check-circle me-1" />Transaksi berhasil disimpan.
          </div>
        </div>
      )}
      <div className="container no-print mb-3 text-center" style={{ maxWidth: 420 }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
          <i className="bi bi-printer me-1" />Cetak Struk
        </button>{' '}
        <Link href="/pos" className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-plus-lg me-1" />Transaksi Baru
        </Link>{' '}
        <Link href={`/pos/detail/${id}`} className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-eye me-1" />Detail
        </Link>
      </div>
    </>
  );
}
