/* =============================================================
   Script halaman Kasir (POS) Maxi Laundry
   Hanya aktif di halaman yang menyertakan #posApp.
   ============================================================= */
(function () {
  'use strict';

  var app = document.getElementById('posApp');
  if (!app) return;

  var elBody      = document.getElementById('keranjangBody');
  var elCartInput = document.getElementById('cartHidden');
  var elSubtotal  = document.getElementById('subtotalTxt');
  var elDiskon    = document.getElementById('diskonInput');
  var elOngkir    = document.getElementById('ongkirInput');
  var elDiskonTxt = document.getElementById('diskonTxt');
  var elOngkirTxt = document.getElementById('ongkirTxt');
  var elTotal     = document.getElementById('totalTxt');
  var elKembali   = document.getElementById('kembalianTxt');
  var elStatus    = document.getElementById('statusBayar');
  var elMetode    = document.getElementById('metodeBayar');
  var elQrisWrap  = document.getElementById('qrisWrap');
  var elTransfer  = document.getElementById('transferWrap');
  var elBayar     = document.getElementById('jumlahBayar');
  var elBayarWrap = document.getElementById('bayarWrap');
  var elCari      = document.getElementById('cariLayanan');

  var cart = [];
  try {
    cart = JSON.parse(window.POS_CART || '[]');
  } catch (e) {
    cart = [];
  }
  if (!Array.isArray(cart)) cart = [];

  function rp(n) {
    return 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function serviceById(id) {
    var el = app.querySelector('.svc-item[data-id="' + id + '"]');
    if (!el) return null;
    return {
      id: parseInt(el.getAttribute('data-id'), 10),
      nama: el.getAttribute('data-nama'),
      harga: parseFloat(el.getAttribute('data-harga')) || 0,
      satuan: el.getAttribute('data-satuan') || 'kg'
    };
  }

  function tambah(id) {
    var svc = serviceById(id);
    if (!svc) return;
    var ada = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) { ada = cart[i]; break; }
    }
    if (ada) {
      ada.qty = (Number(ada.qty) || 0) + 1;
    } else {
      cart.push({ id: svc.id, nama: svc.nama, harga: svc.harga, satuan: svc.satuan, qty: 1 });
    }
    render();
  }

  function hapus(idx) {
    cart.splice(idx, 1);
    render();
  }

  function ubahQty(idx, val) {
    var q = parseFloat(String(val).replace(',', '.'));
    if (isNaN(q) || q < 0) q = 0;
    // Hanya satuan kg yang boleh desimal; satuan hitung dibulatkan.
    if (cart[idx] && cart[idx].satuan !== 'kg') q = Math.round(q);
    cart[idx].qty = q;
    hitung();
  }

  function subtotal() {
    var s = 0;
    for (var i = 0; i < cart.length; i++) {
      s += (Number(cart[i].harga) || 0) * (Number(cart[i].qty) || 0);
    }
    return s;
  }

  function hitung() {
    var sub = subtotal();
    var diskon = parseFloat((elDiskon.value || '0').replace(',', '.')) || 0;
    if (diskon < 0) diskon = 0;
    if (diskon > sub) diskon = sub;
    var ongkir = elOngkir ? (parseFloat((elOngkir.value || '0').replace(',', '.')) || 0) : 0;
    if (ongkir < 0) ongkir = 0;
    var total = Math.max(0, sub - diskon + ongkir);

    elSubtotal.textContent = rp(sub);
    if (elDiskonTxt) elDiskonTxt.textContent = '-' + rp(diskon);
    if (elOngkirTxt) elOngkirTxt.textContent = rp(ongkir);
    elTotal.textContent = rp(total);

    var lunas = elStatus.value === 'lunas';
    if (elBayarWrap) elBayarWrap.classList.toggle('d-none', !lunas);
    if (elKembali) {
      if (lunas) {
        var bayar = parseFloat((elBayar.value || '0').replace(/[^0-9.]/g, '')) || 0;
        elKembali.textContent = rp(Math.max(0, bayar - total));
      } else {
        elKembali.textContent = rp(0);
      }
    }
    return total;
  }

  function sinkronMetode() {
    var m = elMetode ? elMetode.value : 'tunai';
    if (elQrisWrap) elQrisWrap.classList.toggle('d-none', m !== 'qris');
    if (elTransfer) elTransfer.classList.toggle('d-none', m !== 'transfer');
  }

  function render() {
    if (!cart.length) {
      elBody.innerHTML = '<tr><td colspan="4" class="cart-empty">' +
        '<i class="bi bi-cart-x fs-4 d-block mb-1"></i>Belum ada layanan dipilih.</td></tr>';
    } else {
      var html = '';
      for (var i = 0; i < cart.length; i++) {
        var it = cart[i];
        var sub = (Number(it.harga) || 0) * (Number(it.qty) || 0);
        var step = it.satuan === 'kg' ? '0.01' : '1';
        html += '<tr>' +
          '<td><div class="fw-semibold">' + esc(it.nama) + '</div>' +
          '<small class="text-secondary">' + rp(it.harga) + '/' + esc(it.satuan) + '</small></td>' +
          '<td><input type="number" min="0" step="' + step + '" class="form-control form-control-sm cart-qty" ' +
          'data-idx="' + i + '" value="' + it.qty + '"></td>' +
          '<td class="text-end">' + rp(sub) + '</td>' +
          '<td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger py-0 px-1" ' +
          'data-hapus="' + i + '"><i class="bi bi-x-lg"></i></button></td>' +
          '</tr>';
      }
      elBody.innerHTML = html;
    }

    // Simpan keranjang ke input tersembunyi agar terbaca saat submit
    if (elCartInput) elCartInput.value = JSON.stringify(cart);

    var ji = document.getElementById('jumlahItem');
    if (ji) ji.textContent = cart.length + ' item';

    hitung();
  }

  // Tambah layanan dari katalog
  app.querySelectorAll('.svc-item').forEach(function (el) {
    el.addEventListener('click', function () {
      tambah(parseInt(el.getAttribute('data-id'), 10));
    });
  });

  // Aksi dalam keranjang (event delegation)
  elBody.addEventListener('input', function (e) {
    var q = e.target.closest('.cart-qty');
    if (q) ubahQty(parseInt(q.getAttribute('data-idx'), 10), q.value);
  });
  elBody.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hapus]');
    if (b) hapus(parseInt(b.getAttribute('data-hapus'), 10));
  });

  // Pencarian & filter kategori
  if (elCari) {
    elCari.addEventListener('input', function () {
      var q = elCari.value.toLowerCase().trim();
      app.querySelectorAll('.svc-item').forEach(function (el) {
        var teks = (el.getAttribute('data-nama') + ' ' + el.getAttribute('data-kode')).toLowerCase();
        el.classList.toggle('d-none', q !== '' && teks.indexOf(q) === -1);
      });
    });
  }
  app.querySelectorAll('.kategori-pill').forEach(function (p) {
    p.addEventListener('click', function () {
      app.querySelectorAll('.kategori-pill').forEach(function (x) { x.classList.remove('active'); });
      p.classList.add('active');
      var kat = p.getAttribute('data-kategori');
      app.querySelectorAll('.svc-item').forEach(function (el) {
        el.classList.toggle('d-none', kat !== '' && el.getAttribute('data-kategori') !== kat);
      });
      if (elCari) elCari.value = '';
    });
  });

  // Perubahan pembayaran
  [elDiskon, elOngkir, elBayar].forEach(function (el) {
    if (el) el.addEventListener('input', hitung);
  });
  if (elStatus) elStatus.addEventListener('change', hitung);
  if (elMetode) elMetode.addEventListener('change', sinkronMetode);

  // Salin nomor rekening (fallback untuk browser tanpa Clipboard API)
  var btnSalin = document.getElementById('salinRekening');
  if (btnSalin) {
    btnSalin.addEventListener('click', function () {
      var val = btnSalin.getAttribute('data-rekening') || '';
      if (!val) return;

      function selesai() {
        var lama = btnSalin.innerHTML;
        btnSalin.innerHTML = '<i class="bi bi-check-lg me-1"></i>Tersalin';
        setTimeout(function () { btnSalin.innerHTML = lama; }, 1600);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); selesai(); } catch (e) {}
        document.body.removeChild(ta);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(selesai, fallback);
      } else {
        fallback();
      }
    });
  }

  // Tombol uang cepat
  app.querySelectorAll('[data-nominal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-nominal');
      if (elBayar) {
        elBayar.value = v === 'pas' ? String(hitung()) : v;
        hitung();
      }
    });
  });

  // Validasi sebelum kirim
  var form = document.getElementById('formKasir');
  if (form) {
    form.addEventListener('submit', function (e) {
      if (!cart.length) {
        e.preventDefault();
        alert('Tambahkan minimal satu layanan sebelum menyimpan transaksi.');
        return;
      }
      if (elCartInput) elCartInput.value = JSON.stringify(cart);
    });
  }

  // ---- Integrasi pesanan online ----
  var elOrderId    = document.getElementById('orderIdHidden');
  var elOrderBadge = document.getElementById('orderBadge');
  var orders       = window.POS_ORDERS || {};

  function tampilBadgeOrder(o) {
    if (!elOrderBadge) return;
    elOrderBadge.classList.remove('d-none');
    elOrderBadge.innerHTML = '<i class="bi bi-link-45deg me-1"></i>Terhubung ke pesanan <strong>' +
      esc(o.kode) + '</strong> &middot; ' + esc(o.nama) +
      ' <button type="button" class="btn btn-sm btn-link p-0 ms-2 align-baseline" id="batalOrder">batalkan</button>';
    var b = document.getElementById('batalOrder');
    if (b) {
      b.addEventListener('click', function () {
        if (elOrderId) elOrderId.value = '0';
        elOrderBadge.classList.add('d-none');
      });
    }
  }

  function prosesOrder(id) {
    var o = orders[id];
    if (!o) return;
    if (elOrderId) elOrderId.value = String(id);

    var fNama = document.querySelector('[name="nama_pelanggan"]');
    var fHp   = document.querySelector('[name="no_hp"]');
    var fCat  = document.querySelector('[name="catatan"]');
    if (fNama) fNama.value = o.nama || '';
    if (fHp)   fHp.value   = o.no_hp || '';
    if (fCat)  fCat.value  = o.catatan || '';

    // Isi keranjang dengan layanan pesanan; berat jadi jumlah awal (bisa diubah).
    if (o.service_id) {
      var qty = (o.berat && o.berat > 0) ? Number(o.berat) : 1;
      if (o.satuan !== 'kg') qty = Math.round(qty) || 1;
      var ada = null;
      for (var i = 0; i < cart.length; i++) {
        if (cart[i].id === o.service_id) { ada = cart[i]; break; }
      }
      if (ada) {
        ada.qty = qty;
      } else {
        var svc = serviceById(o.service_id);
        if (svc) cart.push({ id: svc.id, nama: svc.nama, harga: svc.harga, satuan: svc.satuan, qty: qty });
      }
    }

    render();
    tampilBadgeOrder(o);

    var panel = document.getElementById('pesananSiapPanel');
    if (panel) panel.classList.add('d-none');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  app.querySelectorAll('.btn-proses-order').forEach(function (btn) {
    btn.addEventListener('click', function () {
      prosesOrder(parseInt(btn.getAttribute('data-order'), 10));
    });
  });

  // Pulihkan tautan pesanan bila halaman dimuat ulang setelah galat validasi.
  if (elOrderId && elOrderId.value && elOrderId.value !== '0' && orders[elOrderId.value]) {
    prosesOrder(parseInt(elOrderId.value, 10));
  }

  sinkronMetode();
  render();
})();
