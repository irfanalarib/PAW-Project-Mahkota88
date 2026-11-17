// Konfigurasi aplikasi. Nilai dapat diubah lewat environment variable.
module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  appName: process.env.APP_NAME || 'Kopi Mahkota 88',
  tagline: 'Nikmati kopi pilihan dari tanah Indonesia dengan aroma autentik dan cita rasa terbaik.',
  version: '1.0.0',

  
admin: {
  username: process.env.ADMIN_USER || 'admin',
  password: process.env.ADMIN_PASS || 'mahkota88',
  secret: process.env.ADMIN_SECRET || 'rahasia_mahkota88_2026',
},
};