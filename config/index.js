// Konfigurasi aplikasi. Nilai dapat diubah lewat environment variable.
const rawWa = String(process.env.ADMIN_WA || '6285161939293').replace(/\D/g, '');
const adminWa = rawWa.startsWith('0')
  ? '62' + rawWa.slice(1)
  : rawWa.startsWith('68')
    ? '62' + rawWa.slice(1)
    : rawWa;

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  appName: process.env.APP_NAME || 'Kopi Mahkota 88',
  tagline: 'Nikmati kopi pilihan dari tanah Indonesia dengan aroma autentik dan cita rasa terbaik.',
  version: '1.0.0',
  adminWa,

  admin: {
    username: process.env.ADMIN_USER || 'admin',
    password: process.env.ADMIN_PASS || 'mahkota88',
    secret: process.env.ADMIN_SECRET || 'rahasia_mahkota88_2026',
  },
};