const express = require('express');

const ApiController = require('../controllers/apiController');
const OrderController = require('../controllers/orderController');
const chatRoutes = require('./chat.routes');
const { requireAdmin } = require('../middlewares/authAdmin');

const router = express.Router();

// Status aplikasi
router.get('/status', ApiController.status);

// Publik: baca katalog
router.get('/produk', ApiController.produk);
router.get('/produk/:id', ApiController.detail);

// Terproteksi Admin: tambah, ubah, hapus katalog
router.post('/produk', requireAdmin, ApiController.tambah);
router.put('/produk/:id', requireAdmin, ApiController.ubah);
router.delete('/produk/:id', requireAdmin, ApiController.hapus);

// Transaksi Guest Checkout (Publik) & Manajemen Pesanan (Admin)
router.post('/orders', OrderController.buat);
router.get('/orders', requireAdmin, OrderController.daftar);
router.get('/orders/:orderId', requireAdmin, OrderController.detailByKode);
router.put('/orders/:id/status', requireAdmin, OrderController.ubahStatus);

// Integrasi AI Chat Assistant
router.use('/chat', chatRoutes);

module.exports = router;