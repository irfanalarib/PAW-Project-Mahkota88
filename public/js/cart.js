// public/js/cart.js
(function () {
  var STORAGE_KEY = 'mahkota88_cart';

  var drawer = document.getElementById('drawer-keranjang');
  var backdrop = document.getElementById('backdrop-keranjang');
  var btnBuka = document.getElementById('btn-buka-keranjang');
  var btnTutup = document.getElementById('btn-tutup-keranjang');
  var badge = document.getElementById('badge-keranjang');
  var listEl = document.getElementById('daftar-item-keranjang');
  var kosongEl = document.getElementById('keranjang-kosong');
  var formCheckout = document.getElementById('form-guest-checkout');
  var totalEl = document.getElementById('total-harga-keranjang');
  var errEl = document.getElementById('error-checkout');
  var btnSubmit = document.getElementById('btn-buat-pesanan');
  var toastEl = document.getElementById('toast-keranjang');

  if (!drawer) return;

  function formatRupiah(angka) {
    return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
  }

  function bacaCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function simpanCart(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    renderCart();
  }

  var toastTimer;
  function tampilkanToast(pesan) {
    if (!toastEl) return;
    toastEl.textContent = pesan;
    toastEl.classList.remove('opacity-0', 'translate-y-4');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.add('opacity-0', 'translate-y-4');
    }, 2200);
  }

  function bukaDrawer() {
    renderCart();
    drawer.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function tutupDrawer() {
    drawer.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function renderCart() {
    var cart = bacaCart();
    var totalQty = cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
    var totalHarga = cart.reduce(function (sum, item) { return sum + item.harga * item.qty; }, 0);

    if (badge) {
      if (totalQty > 0) {
        badge.textContent = totalQty;
        badge.classList.remove('hidden');
        badge.classList.add('flex');
      } else {
        badge.classList.add('hidden');
        badge.classList.remove('flex');
      }
    }

    if (cart.length === 0) {
      listEl.innerHTML = '';
      kosongEl.classList.remove('hidden');
      formCheckout.classList.add('hidden');
      return;
    }

    kosongEl.classList.add('hidden');
    formCheckout.classList.remove('hidden');
    totalEl.textContent = formatRupiah(totalHarga);

    listEl.innerHTML = cart
      .map(function (item) {
        return (
          '<div class="flex items-center justify-between gap-3 rounded-2xl bg-ivory p-3.5 ring-1 ring-brown/10">' +
            '<div class="min-w-0 flex-1">' +
              '<p class="truncate text-sm font-semibold text-brown">' + item.nama + '</p>' +
              '<p class="text-xs text-brown/60">' + item.berat + ' &middot; ' + formatRupiah(item.harga) + '</p>' +
            '</div>' +
            '<div class="flex items-center gap-2">' +
              '<button type="button" data-ubah-qty="-1" data-id="' + item.id + '" class="flex h-7 w-7 items-center justify-center rounded-full border border-brown/20 text-sm font-bold hover:bg-cream">-</button>' +
              '<span class="w-5 text-center text-xs font-semibold">' + item.qty + '</span>' +
              '<button type="button" data-ubah-qty="1" data-id="' + item.id + '" class="flex h-7 w-7 items-center justify-center rounded-full border border-brown/20 text-sm font-bold hover:bg-cream">+</button>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  document.addEventListener('click', function (e) {
    var btnTambah = e.target.closest('[data-tambah-keranjang]');
    if (btnTambah) {
      var id = Number(btnTambah.dataset.id);
      var nama = btnTambah.dataset.nama;
      var harga = Number(btnTambah.dataset.harga);
      var berat = btnTambah.dataset.berat;
      var stok = Number(btnTambah.dataset.stok);

      var cart = bacaCart();
      var existing = cart.find(function (i) { return i.id === id; });

      if (existing) {
        if (existing.qty >= stok) {
          tampilkanToast('Maksimal stok tersedia (' + stok + ')');
          return;
        }
        existing.qty += 1;
      } else {
        if (stok <= 0) return;
        cart.push({ id: id, nama: nama, harga: harga, berat: berat, stok: stok, qty: 1 });
      }

      simpanCart(cart);
      tampilkanToast(nama + ' ditambahkan ke keranjang');
      return;
    }

    var btnQty = e.target.closest('[data-ubah-qty]');
    if (btnQty) {
      var targetId = Number(btnQty.dataset.id);
      var delta = Number(btnQty.dataset.ubahQty);
      var cartSaatIni = bacaCart();
      var idx = cartSaatIni.findIndex(function (i) { return i.id === targetId; });

      if (idx !== -1) {
        var baru = cartSaatIni[idx].qty + delta;
        if (baru <= 0) {
          cartSaatIni.splice(idx, 1);
        } else if (baru > cartSaatIni[idx].stok) {
          tampilkanToast('Stok maksimal tercapai');
          return;
        } else {
          cartSaatIni[idx].qty = baru;
        }
        simpanCart(cartSaatIni);
      }
    }
  });

  if (btnBuka) btnBuka.addEventListener('click', bukaDrawer);
  if (btnTutup) btnTutup.addEventListener('click', tutupDrawer);
  if (backdrop) backdrop.addEventListener('click', tutupDrawer);

  formCheckout.addEventListener('submit', async function (e) {
    e.preventDefault();
    errEl.classList.add('hidden');

    var cart = bacaCart();
    if (cart.length === 0) return;

    var payload = {
      nama_pembeli: formCheckout.elements.nama_pembeli.value.trim(),
      no_wa: formCheckout.elements.no_wa.value.trim(),
      alamat: formCheckout.elements.alamat.value.trim(),
      items: cart.map(function (i) {
        return { produk_id: i.id, qty: i.qty };
      }),
    };

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Memproses Pesanan...';

    try {
      var res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      var hasil = await res.json();

      if (!res.ok) {
        errEl.textContent = hasil.pesan || 'Gagal membuat pesanan.';
        errEl.classList.remove('hidden');
        return;
      }

      var order = hasil.data;
      var adminWa = formCheckout.dataset.adminWa || '6285161939293';
      var appName = formCheckout.dataset.appName || 'Kopi Mahkota 88';

      localStorage.removeItem(STORAGE_KEY);
      formCheckout.reset();
      renderCart();
      tutupDrawer();

      var pesanWa =
        'Halo Admin ' + appName + ', saya ingin konfirmasi pesanan baru:\n\n' +
        'ID Pesanan: ' + order.order_id + '\n' +
        'Nama: ' + order.nama_pembeli + '\n\n' +
        'Mohon informasi metode pembayaran untuk pesanan tersebut. Terima kasih.';

      var urlWa = 'https://wa.me/' + adminWa + '?text=' + encodeURIComponent(pesanWa);
      window.location.href = urlWa;
    } catch (err) {
      errEl.textContent = 'Tidak dapat terhubung ke server. Periksa koneksi Anda.';
      errEl.classList.remove('hidden');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Buat Pesanan & Lanjut WhatsApp';
    }
  });

  renderCart();
})();