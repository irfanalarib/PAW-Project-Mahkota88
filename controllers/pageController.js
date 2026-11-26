// controllers/pageController.js
const ProdukModel = require('../models/produkModel');
const OrderModel = require('../models/orderModel');
const config = require('../config');
const { COOKIE_NAME, buatTokenAdmin, cekSesiAdmin } = require('../middlewares/authAdmin');

const PageController = {
  // GET /
  async home(req, res, next) {
    try {
      const [produk, totalTersedia] = await Promise.all([
        ProdukModel.getAll(),
        ProdukModel.countTersedia(),
      ]);

      const asalKopi = [];
      produk.forEach((p) => {
        if (p.asal && asalKopi.length < 3 && !asalKopi.some((a) => a.daerah === p.asal)) {
          asalKopi.push({ daerah: p.asal, nama: p.nama });
        }
      });

      res.render('index', {
        title: 'Home',
        produk,
        totalTersedia,
        totalProduk: produk.length,
        asalKopi,
        isAdmin: cekSesiAdmin(req),
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /admin/login
  loginForm(req, res) {
    if (cekSesiAdmin(req)) {
      return res.redirect('/admin/produk');
    }
    res.render('admin/login', {
      title: 'Login Admin',
      error: null,
    });
  },

  // POST /admin/login
  loginProses(req, res) {
    const { username, password } = req.body;

    if (username === config.admin.username && password === config.admin.password) {
      const token = buatTokenAdmin(username);
      res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      });
      return res.redirect('/admin/produk');
    }

    return res.status(401).render('admin/login', {
      title: 'Login Admin',
      error: 'Username atau password admin salah.',
    });
  },

  // GET /admin/logout
  logout(req, res) {
    res.clearCookie(COOKIE_NAME);
    return res.redirect('/');
  },

  // GET /admin/produk
  async adminProduk(req, res, next) {
    try {
      res.render('admin/produk', {
        title: 'Kelola Katalog',
        produk: await ProdukModel.getAll(),
        isAdmin: true,
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /admin/pesanan
  async adminPesanan(req, res, next) {
    try {
      res.render('admin/pesanan', {
        title: 'Kelola Pesanan',
        orders: await OrderModel.getAll(),
        isAdmin: true,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = PageController;