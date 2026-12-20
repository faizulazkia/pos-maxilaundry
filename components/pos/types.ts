export type Layanan = {
  id: number;
  kode: string;
  nama: string;
  kategori: string;
  harga: string;
  satuan: string;
};

export type OrderSiap = {
  id: number;
  kode_order: string;
  nama: string;
  no_hp: string;
  alamat: string | null;
  catatan: string | null;
  service_id: number | null;
  nama_layanan: string | null;
  satuan: string | null;
  berat: string | null;
};

export type CartItem = {
  id: number;
  nama: string;
  harga: number;
  satuan: string;
  qty: number;
};
