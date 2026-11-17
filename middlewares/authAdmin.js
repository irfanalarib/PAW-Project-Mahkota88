// middlewares/authAdmin.js
const crypto = require('crypto');
const config = require('../config');

const COOKIE_NAME = 'mahkota_admin';

// Membuat token tervalidasi HMAC dari username admin
function buatTokenAdmin(username) {
  const signature = crypto
    .createHmac('sha256', config.admin.secret)
    .update(username)
    .digest('hex');
  return `${username}.${signature}`;
}

// Mengecek apakah cookie yang dikirim browser valid
function cekSesiAdmin(req) {
  const cookieHeader = req.headers.cookie || '';
  const cookies = Object.fromEntries(
    cookieHeader.split(';').map((c) => {
      const [key, ...val] = c.trim().split('=');
      return [key, decodeURIComponent(val.join('='))];
    })
  );

  const token = cookies[COOKIE_NAME];
  if (!token) return false;

  const expectedToken = buatTokenAdmin(config.admin.username);
  return token === expectedToken;
}

// Middleware untuk melindungi rute halaman & API admin
function requireAdmin(req, res, next) {
  if (cekSesiAdmin(req)) {
    res.locals.isAdmin = true;
    return next();
  }

  if (req.originalUrl.startsWith('/api')) {
    return res.status(401).json({
      status: 'error',
      pesan: 'Akses ditolak. Silakan login sebagai admin terlebih dahulu.',
    });
  }

  return res.redirect('/admin/login');
}

module.exports = {
  COOKIE_NAME,
  buatTokenAdmin,
  cekSesiAdmin,
  requireAdmin,
};