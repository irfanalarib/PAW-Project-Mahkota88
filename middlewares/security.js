// middlewares/security.js
const rateLimit = require('express-rate-limit');

// 1. Pembatas percobaan login admin (Anti Brute Force: maks 5x per 15 menit)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).render('admin/login', {
      title: 'Login Admin',
      error: 'Terlalu banyak percobaan login. Silakan coba lagi setelah 15 menit.',
    });
  },
});

// 2. Pembatas request API & Chat AI (Anti Spam / DDoS ringan: maks 30x per menit)
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    pesan: 'Terlalu banyak permintaan dari IP Anda. Silakan tunggu 1 menit.',
  },
});

// 3. Sanitasi rekursif req.body untuk menetralisir payload XSS (<script>, event handler, dll)
function bersihkanString(teks) {
  if (typeof teks !== 'string') return teks;
  return teks
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim();
}

function sanitasiObjek(data) {
  if (typeof data === 'string') return bersihkanString(data);
  if (Array.isArray(data)) return data.map(sanitasiObjek);
  if (data && typeof data === 'object') {
    const hasil = {};
    for (const key of Object.keys(data)) {
      hasil[key] = sanitasiObjek(data[key]);
    }
    return hasil;
  }
  return data;
}

function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitasiObjek(req.body);
  }
  next();
}

module.exports = {
  loginLimiter,
  apiLimiter,
  sanitizeInput,
};