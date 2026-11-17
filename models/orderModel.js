// models/orderModel.js
// Model pesanan: definisi tabel "orders" dan semua operasi transaksi Guest Checkout.
const crypto = require('crypto');
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const ProdukModel = require('./produkModel');

const Order = sequelize.define(
  'Order',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    order_id: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    nama_pembeli: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notNull: { msg: 'Nama pembeli wajib diisi' },
        notEmpty: { msg: 'Nama pembeli wajib diisi' },
      },
    },
    no_wa: {
      type: DataTypes.STRING(25),
      allowNull: false,
      validate: {
        notNull: { msg: 'Nomor WhatsApp wajib diisi' },
        notEmpty: { msg: 'Nomor WhatsApp wajib diisi' },
      },
    },
    alamat: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Alamat pengiriman wajib diisi' },
        notEmpty: { msg: 'Alamat pengiriman wajib diisi' },
      },
    },
    // Menyimpan array rincian item: [{ produk_id, nama, harga, qty, subtotal }]
    items: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    total_harga: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: { args: [0], msg: 'Total harga tidak valid' },
      },
    },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'Menunggu Pembayaran',
    },
  },
  { tableName: 'orders', timestamps: true }
);

const plain = (row) => (row ? row.get({ plain: true }) : null);

// Pembangkit Order ID unik format #ORD-XXXX (contoh: #ORD-7A2F)
function generateOrderId() {
  const kode = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `#ORD-${kode}`;
}

const OrderModel = {
  async getAll() {
    const rows = await Order.findAll({ order: [['createdAt', 'DESC']] });
    return rows.map(plain);
  },

  async getByOrderId(orderId) {
    const row = await Order.findOne({ where: { order_id: orderId } });
    return plain(row);
  },

  async getById(id) {
    return plain(await Order.findByPk(id));
  },

  /**
   * Membuat pesanan baru secara aman:
   * - Mengambil harga asli dari database (mencegah manipulasi harga dari client)
   * - Memvalidasi ketersediaan stok
   * - Mengurangi stok produk & menyimpan pesanan dalam 1 transaksi atomik
   */
  async buatPesanan({ nama_pembeli, no_wa, alamat, items }) {
    if (!Array.isArray(items) || items.length === 0) {
      const err = new Error('Keranjang belanja tidak boleh kosong');
      err.status = 400;
      throw err;
    }

    return await sequelize.transaction(async (t) => {
      let totalHarga = 0;
      const rincianValid = [];

      for (const item of items) {
        const produkId = Number(item.produk_id || item.id);
        const qty = Number(item.qty);

        if (!Number.isInteger(produkId) || !Number.isInteger(qty) || qty <= 0) {
          const err = new Error('Format item pesanan atau jumlah (qty) tidak valid');
          err.status = 400;
          throw err;
        }

        const produk = await ProdukModel.getById(produkId);
        if (!produk) {
          const err = new Error(`Produk dengan ID ${produkId} tidak ditemukan`);
          err.status = 404;
          throw err;
        }

        if (produk.stok < qty) {
          const err = new Error(`Stok "${produk.nama}" tidak mencukupi (tersisa ${produk.stok})`);
          err.status = 400;
          throw err;
        }

        const subtotal = produk.harga * qty;
        totalHarga += subtotal;

        rincianValid.push({
          produk_id: produk.id,
          nama: produk.nama,
          berat: produk.berat || '-',
          harga: produk.harga,
          qty,
          subtotal,
        });

        // Kurangi stok produk di database
        await ProdukModel.update(produk.id, { stok: produk.stok - qty });
      }

      // Pastikan kode Order ID benar-benar unik
      let orderId = generateOrderId();
      while (await Order.findOne({ where: { order_id: orderId }, transaction: t })) {
        orderId = generateOrderId();
      }

      const baru = await Order.create(
        {
          order_id: orderId,
          nama_pembeli: String(nama_pembeli || '').trim(),
          no_wa: String(no_wa || '').trim(),
          alamat: String(alamat || '').trim(),
          items: rincianValid,
          total_harga: totalHarga,
          status: 'Menunggu Pembayaran',
        },
        { transaction: t }
      );

      return plain(baru);
    });
  },

  async updateStatus(id, status) {
    const STATUS_VALID = ['Menunggu Pembayaran', 'Diproses', 'Selesai', 'Dibatalkan'];
    if (!STATUS_VALID.includes(status)) {
      const err = new Error('Status pesanan tidak valid');
      err.status = 400;
      throw err;
    }

    const row = await Order.findByPk(id);
    if (!row) return null;
    await row.update({ status });
    return plain(row);
  },
};

module.exports = OrderModel;