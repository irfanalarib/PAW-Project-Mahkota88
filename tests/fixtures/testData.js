// tests/fixtures/testData.js
module.exports = {
  adminValid: {
    username: process.env.ADMIN_USER || 'admin',
    password: process.env.ADMIN_PASS || 'mahkota88',
  },
  adminSalah: {
    username: 'admin',
    password: 'password_salah_123',
  },
  produkDummy: {
    nama: 'Kopi Uji Praktikum 11',
    asal: 'Rejang Lebong',
    roast: 'Medium',
    berat: '200 gr',
    harga: 75000,
    stok: 10,
    notes: 'Cokelat, Karamel',
  },
  orderDummy: {
    nama_pembeli: 'Gibran Penguji',
    no_wa: '081234567890',
    alamat: 'Jl. Brawijaya, Kasihan, Bantul',
  },
};