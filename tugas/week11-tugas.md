# Tugas Praktikum 11 — Implementasi Unit Testing dan Integration Testing

- **Nama:** Muhamad Irfan Al-Arib
- **NIM:** 20240140171
- **Kelas:** TI-D (Semester 5)
- **Proyek:** Kopi Mahkota 88 (`PAW-Project-KopiMahkota88`)

---

## 1. Screenshot 1 — Unit Testing
Hasil eksekusi Unit Testing terisolasi (tanpa koneksi database) untuk lapisan `utils`, `controllers`, dan `services` menggunakan perintah `npx vitest run tests/unit`:

![Hasil Unit Testing](./images/unit-testing.png)

---

## 2. Screenshot 2 — Integration Testing
Hasil eksekusi Integration Testing endpoint HTTP API (`auth.test.js`, `products.test.js`, dan `orders.test.js`) menggunakan Supertest dan Vitest dengan perintah `npx vitest run tests/integration`:

![Hasil Integration Testing](./images/integration-testing.png)

---

## 3. Screenshot 3 — Code Coverage
Laporan cakupan kode (*Statements*, *Branches*, *Functions*, dan *Lines*) menggunakan `@vitest/coverage-v8` dengan perintah `npm run test:coverage`:

![Hasil Code Coverage](./images/code-coverage.png)