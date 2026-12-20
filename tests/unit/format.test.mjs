import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  angka,
  excerpt,
  kodeDenganPrefix,
  rp,
  satuanDesimal,
  statusPesanan,
  tgl,
  waLink,
  waNomor,
} from '../../lib/format.ts';

test('rp memformat rupiah tanpa desimal', () => {
  assert.equal(rp(51500), 'Rp51.500');
  assert.equal(rp('14000'), 'Rp14.000');
  assert.equal(rp(0), 'Rp0');
  assert.equal(rp(null), 'Rp0');
});

test('angka memformat ribuan dan desimal Indonesia', () => {
  assert.equal(angka(1234567, 2), '1.234.567,00');
  assert.equal(angka(4), '4');
  assert.equal(angka('2.5', 2), '2,50');
});

test('tgl memakai zona waktu WIB dan menangani nilai kosong', () => {
  assert.equal(tgl('2026-12-18T02:54:00Z'), '18 Desember 2026, 09:54 WIB');
  assert.equal(tgl('2026-12-18T02:54:00Z', false), '18 Desember 2026');
  assert.equal(tgl('2026-12-31T18:30:00Z'), '1 Januari 2027, 01:30 WIB');
  assert.equal(tgl(null), '-');
  assert.equal(tgl('bukan tanggal'), '-');
});

test('statusPesanan memetakan label dan kelas lencana', () => {
  assert.deepEqual(statusPesanan('dikonfirmasi'), { label: 'Dikonfirmasi', kelas: 'bg-success' });
  assert.deepEqual(statusPesanan('tidak-dikenal'), { label: 'tidak-dikenal', kelas: 'bg-secondary' });
});

test('waNomor menormalkan nomor Indonesia ke awalan 62', () => {
  assert.equal(waNomor('0812-4873-5753'), '6281248735753');
  assert.equal(waNomor('812 4873 5753'), '6281248735753');
  assert.equal(waNomor('62812 4873 5753'), '6281248735753');
});

test('waLink membentuk tautan WhatsApp dan mengodekan pesan', () => {
  assert.equal(waLink('0812-4873-5753'), 'https://wa.me/6281248735753');
  assert.equal(waLink('0812-4873-5753', 'Halo dunia'), 'https://wa.me/6281248735753?text=Halo%20dunia');
});

test('excerpt membersihkan tag dan memotong teks panjang', () => {
  assert.equal(excerpt('<b>Halo</b> dunia'), 'Halo dunia');
  assert.equal(excerpt('Halo dunia', 5), 'Halo ...');
  assert.equal(excerpt(null), '');
});

test('satuanDesimal hanya kg yang menerima kuantitas pecahan', () => {
  assert.equal(satuanDesimal('kg'), true);
  assert.equal(satuanDesimal('KG'), true);
  assert.equal(satuanDesimal('pcs'), false);
  assert.equal(satuanDesimal('pasang'), false);
});

test('kodeDenganPrefix menaikkan nomor urut empat digit', () => {
  assert.equal(kodeDenganPrefix('TRX261221', null), 'TRX261221-0001');
  assert.equal(kodeDenganPrefix('TRX261221', 'TRX261221-0003'), 'TRX261221-0004');
  assert.equal(kodeDenganPrefix('TRX261221', 'TRX261221-0099'), 'TRX261221-0100');
});
