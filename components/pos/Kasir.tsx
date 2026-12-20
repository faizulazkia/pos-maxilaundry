'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { angka, rp, satuanDesimal } from '@/lib/format';
import type { CartItem, Layanan, OrderSiap } from './types';

type Props = {
  services: Layanan[];
  kategori: string[];
  orders: OrderSiap[];
  setting: { nama_toko: string; nama_bank: string; no_rekening: string; nama_rekening: string };
};

function bulat(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function angkaInput(v: string): number {
  const n = Number(v.replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export default function Kasir({ services, kategori, orders, setting }: Props) {
  const router = useRouter();
  const [cari, setCari] = useState('');
  const [katAktif, setKatAktif] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [nama, setNama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [catatan, setCatatan] = useState('');
  const [diskon, setDiskon] = useState('0');
  const [ongkir, setOngkir] = useState('0');
  const [metode, setMetode] = useState('tunai');
  const [statusBayar, setStatusBayar] = useState('lunas');
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [orderId, setOrderId] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [tersalin, setTersalin] = useState(false);

  const tersaring = useMemo(() => {
    const q = cari.toLowerCase().trim();
    return services.filter((s) => {
      const cocokKat = katAktif === '' || s.kategori === katAktif;
      const cocokCari = q === '' || `${s.nama} ${s.kode}`.toLowerCase().includes(q);
      return cocokKat && cocokCari;
    });
  }, [services, cari, katAktif]);

  const subtotal = useMemo(
    () => bulat(cart.reduce((jumlah, it) => jumlah + it.harga * it.qty, 0)),
    [cart],
  );
  let diskonAngka = bulat(angkaInput(diskon));
  if (diskonAngka < 0) diskonAngka = 0;
  if (diskonAngka > subtotal) diskonAngka = subtotal;
  let ongkirAngka = bulat(angkaInput(ongkir));
  if (ongkirAngka < 0) ongkirAngka = 0;
  const total = bulat(subtotal - diskonAngka + ongkirAngka);
  let bayarAngka = bulat(angkaInput(jumlahBayar));
  if (bayarAngka < 0) bayarAngka = 0;
  const kembalian = statusBayar === 'lunas' ? bulat(Math.max(0, bayarAngka - total)) : 0;

  function tambah(svc: Layanan) {
    setCart((prev) => {
      const i = prev.findIndex((it) => it.id === svc.id);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + 1 };
        return next;
      }
      return [...prev, { id: svc.id, nama: svc.nama, harga: Number(svc.harga), satuan: svc.satuan, qty: 1 }];
    });
  }

  function ubahQty(idx: number, nilai: string) {
    let q = angkaInput(nilai);
    if (q < 0) q = 0;
    const item = cart[idx];
    if (item && !satuanDesimal(item.satuan)) q = Math.round(q);
    setCart((prev) => prev.map((it, i) => (i === idx ? { ...it, qty: q } : it)));
  }

  function hapus(idx: number) {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  }

  function prosesOrder(o: OrderSiap) {
    if (!o.service_id) return;
    setOrderId(o.id);
    setNama(o.nama || '');
    setNoHp(o.no_hp || '');
    setCatatan(o.catatan || '');
    const svc = services.find((s) => s.id === o.service_id);
    if (svc) {
      let qty = Number(o.berat) > 0 ? Number(o.berat) : 1;
      if (!satuanDesimal(svc.satuan)) qty = Math.round(qty) || 1;
      setCart((prev) => {
        const i = prev.findIndex((it) => it.id === svc.id);
        if (i >= 0) {
          const next = [...prev];
          next[i] = { ...next[i], qty };
          return next;
        }
        return [...prev, { id: svc.id, nama: svc.nama, harga: Number(svc.harga), satuan: svc.satuan, qty }];
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function batalOrder() {
    setOrderId(0);
  }

  function bayarCepat(nilai: string) {
    setJumlahBayar(nilai === 'pas' ? String(total) : nilai);
  }

  async function salinRekening() {
    if (!setting.no_rekening) return;
    try {
      await navigator.clipboard.writeText(setting.no_rekening);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 1600);
    } catch {
      setTersalin(false);
    }
  }

  async function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const daftar: string[] = [];
    if (nama.trim() === '') daftar.push('Nama pelanggan wajib diisi.');
    if (cart.length === 0) daftar.push('Tambahkan minimal satu layanan.');
    if (cart.some((it) => it.qty <= 0)) daftar.push('Jumlah tiap layanan harus lebih dari 0.');
    if (statusBayar === 'lunas' && bayarAngka < total) daftar.push('Jumlah bayar kurang dari total tagihan.');
    if (daftar.length) {
      setErrors(daftar);
      return;
    }

    setErrors([]);
    setLoading(true);
    try {
      const res = await fetch('/api/pos/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_pelanggan: nama,
          no_hp: noHp,
          catatan,
          diskon: diskonAngka,
          ongkir: ongkirAngka,
          metode_bayar: metode,
          status_bayar: statusBayar,
          jumlah_bayar: bayarAngka,
          order_id: orderId,
          cart: cart.map((it) => ({ id: it.id, qty: it.qty })),
        }),
      });
      const data = (await res.json()) as { ok: boolean; pesan?: string; id?: number };
      if (!res.ok || !data.ok || !data.id) {
        setErrors([data.pesan || 'Gagal menyimpan transaksi.']);
        return;
      }
      router.push(`/pos/struk/${data.id}?baru=1`);
    } catch {
      setErrors(['Gagal menyimpan transaksi.']);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="posApp">
      {errors.length > 0 && (
        <div className="alert alert-danger">
          <strong>Periksa kembali:</strong>
          <ul className="mb-0 small">
            {errors.map((er, i) => (
              <li key={i}>{er}</li>
            ))}
          </ul>
        </div>
      )}

      {orders.length > 0 && orderId === 0 && (
        <div className="pos-panel p-3 mb-3" id="pesananSiapPanel">
          <div className="pos-panel-head px-0 pt-0 mb-2">
            <i className="bi bi-inbox" /> Pesanan Siap Diproses
            <span className="ms-auto badge text-bg-warning">{orders.length}</span>
          </div>
          <p className="small text-secondary mb-2">
            Pesanan online yang sudah dikonfirmasi admin. Klik <strong>Proses</strong> untuk mengisi keranjang,
            lalu timbang berat aktual sebelum dibayar. Pesanan otomatis ditandai <em>Selesai</em> setelah
            transaksi disimpan.
          </p>
          <div className="d-flex flex-column gap-2">
            {orders.map((o) => (
              <div key={o.id} className="d-flex flex-wrap align-items-center gap-2 border rounded p-2 bg-white">
                <div className="flex-grow-1">
                  <div className="fw-semibold small">
                    {o.kode_order} &middot; {o.nama}
                  </div>
                  <small className="text-secondary">
                    {o.nama_layanan || 'Layanan belum dipilih'}
                    {o.berat !== null && (
                      <>
                        {' '}
                        &middot; est. {angka(o.berat, 2)} {o.satuan || 'kg'}
                      </>
                    )}
                    {o.no_hp && (
                      <>
                        {' '}
                        &middot; {o.no_hp}
                      </>
                    )}
                  </small>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-primary btn-proses-order"
                  onClick={() => prosesOrder(o)}
                  disabled={!o.service_id}
                  title={o.service_id ? undefined : 'Layanan pesanan tidak aktif'}
                >
                  <i className="bi bi-cart-plus me-1" />Proses
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-7 col-xl-8">
          <div className="pos-panel p-3 mb-3">
            <div className="pos-cari mb-3">
              <i className="bi bi-search" />
              <input
                type="text"
                id="cariLayanan"
                className="form-control"
                placeholder="Cari layanan atau kode..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
              />
            </div>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <button
                type="button"
                className={`kategori-pill${katAktif === '' ? ' active' : ''}`}
                onClick={() => {
                  setKatAktif('');
                  setCari('');
                }}
              >
                Semua
              </button>
              {kategori.map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`kategori-pill${katAktif === k ? ' active' : ''}`}
                  onClick={() => {
                    setKatAktif(k);
                    setCari('');
                  }}
                >
                  {k}
                </button>
              ))}
            </div>

            {services.length === 0 ? (
              <p className="text-secondary text-center py-4 mb-0">
                Belum ada layanan aktif. Tambahkan lewat panel admin &rarr; Layanan &amp; Harga.
              </p>
            ) : tersaring.length === 0 ? (
              <p className="text-secondary text-center py-4 mb-0">Tidak ada layanan yang cocok.</p>
            ) : (
              <div className="svc-grid">
                {tersaring.map((s) => (
                  <div
                    key={s.id}
                    className="svc-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => tambah(s)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') tambah(s);
                    }}
                  >
                    <div className="svc-kode">{s.kode}</div>
                    <div className="svc-nama">{s.nama}</div>
                    <div className="svc-harga">
                      {rp(s.harga)}
                      <small>/{s.satuan}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5 col-xl-4">
          <div className="keranjang-wrap">
            <form onSubmit={simpan} className="pos-panel p-3">
              <div className="pos-panel-head px-0 pt-0 mb-2">
                <i className="bi bi-cart3" /> Keranjang
                <span className="ms-auto badge text-bg-light">{cart.length} item</span>
              </div>

              {orderId > 0 && (
                <div className="alert alert-info py-1 px-2 small d-flex align-items-center mb-2">
                  <i className="bi bi-link-45deg me-1" />
                  <span className="flex-grow-1">
                    Terhubung ke pesanan {orders.find((o) => o.id === orderId)?.kode_order || `#${orderId}`}
                  </span>
                  <button type="button" className="btn btn-sm btn-link p-0" onClick={batalOrder}>
                    batalkan
                  </button>
                </div>
              )}

              <div className="table-responsive mb-2" style={{ maxHeight: 260, overflowY: 'auto' }}>
                <table className="table cart-table">
                  <tbody>
                    {cart.length === 0 ? (
                      <tr>
                        <td className="cart-empty" colSpan={4}>
                          <i className="bi bi-cart-x fs-4 d-block mb-1" />Belum ada layanan dipilih.
                        </td>
                      </tr>
                    ) : (
                      cart.map((it, idx) => (
                        <tr key={it.id}>
                          <td>
                            <div className="fw-semibold">{it.nama}</div>
                            <small className="text-secondary">
                              {rp(it.harga)}/{it.satuan}
                            </small>
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              step={satuanDesimal(it.satuan) ? '0.01' : '1'}
                              className="form-control form-control-sm cart-qty"
                              value={it.qty}
                              onChange={(e) => ubahQty(idx, e.target.value)}
                            />
                          </td>
                          <td className="text-end">{rp(it.harga * it.qty)}</td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger py-0 px-1"
                              onClick={() => hapus(idx)}
                            >
                              <i className="bi bi-x-lg" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="row g-2 mb-2">
                <div className="col-12">
                  <label className="form-label small mb-1">
                    Nama Pelanggan <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama pelanggan"
                  />
                </div>
                <div className="col-4">
                  <label className="form-label small mb-1">No. HP</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    placeholder="0812..."
                  />
                </div>
                <div className="col-4">
                  <label className="form-label small mb-1">Diskon (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="form-control form-control-sm"
                    value={diskon}
                    onChange={(e) => setDiskon(e.target.value)}
                  />
                </div>
                <div className="col-4">
                  <label className="form-label small mb-1">Ongkir (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="form-control form-control-sm"
                    value={ongkir}
                    onChange={(e) => setOngkir(e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Catatan (opsional), mis: tanpa pewangi"
                  />
                </div>
              </div>

              <div className="bg-soft rounded p-2 mb-2">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>{rp(subtotal)}</span>
                </div>
                <div className="total-row">
                  <span>Diskon</span>
                  <span>-{rp(diskonAngka)}</span>
                </div>
                <div className="total-row">
                  <span>Ongkir</span>
                  <span>{rp(ongkirAngka)}</span>
                </div>
                <div className="total-row grand">
                  <span>Total</span>
                  <span>{rp(total)}</span>
                </div>
              </div>

              <div className="row g-2 mb-2">
                <div className="col-6">
                  <label className="form-label small mb-1">Metode Bayar</label>
                  <select
                    className="form-select form-select-sm"
                    value={metode}
                    onChange={(e) => setMetode(e.target.value)}
                  >
                    <option value="tunai">Tunai</option>
                    <option value="transfer">Transfer</option>
                    <option value="qris">QRIS</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small mb-1">Status</label>
                  <select
                    className="form-select form-select-sm"
                    value={statusBayar}
                    onChange={(e) => setStatusBayar(e.target.value)}
                  >
                    <option value="lunas">Lunas</option>
                    <option value="belum_bayar">Belum Bayar</option>
                  </select>
                </div>

                <div className={`col-12${statusBayar === 'lunas' ? '' : ' d-none'}`}>
                  <label className="form-label small mb-1">Jumlah Bayar (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="form-control form-control-sm"
                    value={jumlahBayar}
                    onChange={(e) => setJumlahBayar(e.target.value)}
                    placeholder="0"
                  />
                  <div className="bayar-cepat d-flex gap-1 mt-1">
                    <button type="button" className="btn btn-outline-secondary" onClick={() => bayarCepat('pas')}>
                      Uang pas
                    </button>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => bayarCepat('50000')}>
                      50rb
                    </button>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => bayarCepat('100000')}>
                      100rb
                    </button>
                  </div>
                </div>
                <div className="col-12">
                  <div className="total-row mt-1">
                    <span>Kembalian</span>
                    <span className="kembalian" id="kembalianTxt">
                      {rp(kembalian)}
                    </span>
                  </div>
                </div>
              </div>

              {metode === 'qris' && (
                <div className="metode-panel text-center mb-2" id="qrisWrap">
                  <div className="small text-secondary mb-1">
                    <i className="bi bi-qr-code me-1" />Pindai QRIS ini untuk membayar
                  </div>
                  <img src="/pos/qris.png" alt="QRIS Maxi Laundry" className="img-fluid rounded border bg-white p-1 qris-img" />
                  <div className="small text-secondary mt-1">{setting.nama_toko}</div>
                </div>
              )}
              {metode === 'transfer' && (
                <div className="metode-panel mb-2">
                  <div className="small fw-semibold mb-1">
                    <i className="bi bi-bank2 me-1" />Transfer ke rekening berikut
                  </div>
                  {setting.no_rekening === '' ? (
                    <div className="small text-secondary mb-2">
                      Nomor rekening belum diatur. Isi lewat menu Pengaturan.
                    </div>
                  ) : (
                    <div className="d-flex justify-content-between align-items-center gap-2 rekening-bar">
                      <div className="small">
                        <div>{setting.nama_bank || 'Rekening bank'}</div>
                        <div className="fw-bold fs-6 rekening-nomor">{setting.no_rekening}</div>
                        {setting.nama_rekening && <div className="text-secondary">a.n. {setting.nama_rekening}</div>}
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    className={`btn btn-outline-primary btn-sm mt-2${setting.no_rekening === '' ? ' d-none' : ''}`}
                    onClick={salinRekening}
                  >
                    <i className={`bi ${tersalin ? 'bi-check-lg' : 'bi-clipboard'} me-1`} />
                    {tersalin ? 'Tersalin' : 'Salin nomor'}
                  </button>
                </div>
              )}

              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold" disabled={loading}>
                <i className="bi bi-save me-1" />
                {loading ? 'Menyimpan...' : 'Simpan & Cetak Struk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
