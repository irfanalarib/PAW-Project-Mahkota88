# Tugas Praktikum 12 — Implementasi dan Pengujian Keamanan Aplikasi

- **Nama:** Muhamad Irfan Al-Arib
- **NIM:** 20240140171
- **Kelas:** TI-D (Semester 5)
- **Proyek:** Kopi Mahkota 88 (`PAW-Project-Mahkota88`)

---

## 1. Pengujian Broken Access Control (Otorisasi Admin)
- **Endpoint / Rute Uji:** `GET http://localhost:3000/admin/produk`
- **Skenario Uji:** Mengakses langsung halaman dashboard kelola produk melalui browser dalam kondisi belum login (tanpa cookie sesi admin).
- **Hasil Aktual:** Middleware `requireAdmin` mencegat permintaan tidak terotorisasi dan mengalihkan (*redirect* `302`) pengguna secara otomatis ke halaman `http://localhost:3000/admin/login`.

![Pengujian Broken Access Control](./images-week12/screenshot-1-access-control.png)

---

## 2. Pengujian Brute Force & Rate Limiting
- **Endpoint / Rute Uji:** `POST http://localhost:3000/admin/login`
- **Skenario Uji:** Melakukan percobaan login menggunakan kredensial salah secara berulang kali (6 kali berturut-turut) dalam waktu singkat.
- **Hasil Aktual:** Pada percobaan ke-6, middleware `loginLimiter` (`express-rate-limit`) memblokir permintaan dari IP penguji dengan status `429 Too Many Requests` dan menampilkan peringatan *"Terlalu banyak percobaan login. Silakan coba lagi setelah 15 menit."*

![Pengujian Rate Limiting](./images-week12/screenshot-2-rate-limit.png)

---

## 3. Pengujian Validasi Input Ketat
- **Endpoint / Rute Uji:** Form *Guest Checkout* pada Keranjang Belanja (`POST /api/orders`)
- **Skenario Uji:** Mengirimkan form pemesanan dengan mengosongkan kolom wajib (*Nomor WhatsApp* dan *Alamat Lengkap Pengiriman*).
- **Hasil Aktual:** Validasi form pada browser maupun validasi server pada `orderController.js` menolak pengiriman data tidak lengkap sebelum transaksi diproses ke database.

![Pengujian Validasi Input](./images-week12/screenshot-3-validasi.jpg)

---

## 4. Pengujian Pencegahan XSS (Cross-Site Scripting)

### 4.1. Sanitasi Input pada Form Checkout & Tampilan Admin (`/admin/pesanan`)
- **Skenario Uji:** Memasukkan payload skrip berbahaya `<script>alert('XSS')</script>Irfan` pada kolom **Nama Lengkap** saat melakukan pemesanan, lalu membuka halaman **Verifikasi & Kelola Pesanan** di dashboard admin.
- **Hasil Aktual:** Middleware `sanitizeInput` mengonversi karakter `<` dan `>` menjadi entitas HTML (`&lt;script&gt;alert('XSS')&lt;/script&gt;Irfan`) sehingga payload ditampilkan murni sebagai teks biasa dan tidak mengeksekusi pop-up JavaScript di browser admin.

![Pengujian Pencegahan XSS pada Dashboard Admin](./images-week12/screenshot-4-xss.png)

### 4.2. Sanitasi Input pada Widget Chat *Asisten Mahkota* (`/api/chat`)
- **Skenario Uji:** Mengirimkan prompt berisi payload `<script>alert('XSS')</script> halo` ke widget chat *Asisten Mahkota*.
- **Hasil Aktual:** Input dibersihkan dan dirender sebagai teks biasa pada gelembung percakapan tanpa mengeksekusi skrip, serta *Asisten Mahkota* memberikan respons normal secara aman.

![Pengujian Pencegahan XSS pada Widget Chat](./images-week12/screenshot-4-xss(1).jpg)

---

## 5. Pengujian Pencegahan SQL Injection
- **Endpoint / Rute Uji:** `GET http://localhost:3000/api/orders/' OR '1'='1`
- **Skenario Uji:** Menyisipkan payload SQL Injection klasik `' OR '1'='1` ke dalam parameter kode pesanan pada URL API.
- **Hasil Aktual:** Karena Sequelize ORM menggunakan *parameterized queries*, payload diperlakukan sebagai string pencarian biasa dan server mengembalikan respons JSON aman `404 Not Found` (`"Pesanan #' OR '1'='1 tidak ditemukan"`) tanpa menampilkan error sintaks SQL maupun membocorkan seluruh data tabel pesanan.

![Pengujian Pencegahan SQL Injection](./images-week12/screenshot-5-sqli.png)