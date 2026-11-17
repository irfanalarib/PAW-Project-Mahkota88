const express = require('express');

const ApiController = require('../controllers/apiController');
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

// Integrasi AI Chat Assistant
router.use('/chat', chatRoutes);

module.exports = router;