// controllers/orderController.js
const OrderModel = require('../models/orderModel');
const { idValid, kirimError } = require('../utils/response');

const OrderController = {
  // POST /api/orders (Publik - Guest Checkout)
  async buat(req, res) {
    const { nama_pembeli, no_wa, alamat, items } = req.body;

    if (!nama_pembeli || !String(nama_pembeli).trim()) {
      return res.status(400).json({ status: 'error', pesan: 'Nama pembeli wajib diisi' });
    }
    if (!no_wa || !String(no_wa).trim()) {
      return res.status(400).json({ status: 'error', pesan: 'Nomor WhatsApp wajib diisi' });
    }
    if (!alamat || !String(alamat).trim()) {
      return res.status(400).json({ status: 'error', pesan: 'Alamat pengiriman wajib diisi' });
    }

    try {
      const pesanan = await OrderModel.buatPesanan({
        nama_pembeli,
        no_wa,
        alamat,
        items,
      });

      return res.status(201).json({
        status: 'sukses',
        pesan: 'Pesanan berhasil dibuat',
        data: pesanan,
      });
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ status: 'error', pesan: err.message });
      }
      return kirimError(res, err);
    }
  },

  // GET /api/orders (Khusus Admin - daftar semua pesanan)
  async daftar(req, res) {
    try {
      const orders = await OrderModel.getAll();
      return res.json(orders);
    } catch (err) {
      return kirimError(res, err);
    }
  },

  // GET /api/orders/:orderId (Khusus Admin - cari pesanan berdasarkan #ORD-XXXX)
  async detailByKode(req, res) {
    let kode = decodeURIComponent(req.params.orderId || '').trim().toUpperCase();
    if (!kode.startsWith('#')) kode = `#${kode}`;

    try {
      const pesanan = await OrderModel.getByOrderId(kode);
      if (!pesanan) {
        return res.status(404).json({ status: 'error', pesan: `Pesanan ${kode} tidak ditemukan` });
      }
      return res.json(pesanan);
    } catch (err) {
      return kirimError(res, err);
    }
  },

  // PUT /api/orders/:id/status (Khusus Admin - ubah status pesanan)
  async ubahStatus(req, res) {
    const id = idValid(req.params.id);
    if (!id) {
      return res.status(400).json({ status: 'error', pesan: 'ID pesanan tidak valid' });
    }

    try {
      const diperbarui = await OrderModel.updateStatus(id, req.body.status);
      if (!diperbarui) {
        return res.status(404).json({ status: 'error', pesan: 'Pesanan tidak ditemukan' });
      }
      return res.json({
        status: 'sukses',
        pesan: 'Status pesanan berhasil diperbarui',
        data: diperbarui,
      });
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ status: 'error', pesan: err.message });
      }
      return kirimError(res, err);
    }
  },
};

module.exports = OrderController;