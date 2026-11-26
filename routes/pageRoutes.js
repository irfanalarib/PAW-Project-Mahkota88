const express = require('express');
const PageController = require('../controllers/pageController');
const { requireAdmin } = require('../middlewares/authAdmin');

const router = express.Router();

// Halaman publik pembeli
router.get('/', PageController.home);

// Autentikasi Admin
router.get('/admin/login', PageController.loginForm);
router.post('/admin/login', PageController.loginProses);
router.get('/admin/logout', PageController.logout);

// Halaman terproteksi khusus Admin
router.get('/admin/produk', requireAdmin, PageController.adminProduk);
router.get('/admin/pesanan', requireAdmin, PageController.adminPesanan);

module.exports = router;