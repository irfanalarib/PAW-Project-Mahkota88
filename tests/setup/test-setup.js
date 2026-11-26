// tests/setup/test-setup.js
require('dotenv').config();

process.env.NODE_ENV = 'test';
process.env.ADMIN_USER = process.env.ADMIN_USER || 'admin';
process.env.ADMIN_PASS = process.env.ADMIN_PASS || 'mahkota88';
process.env.ADMIN_SECRET = process.env.ADMIN_SECRET || 'rahasia_mahkota88_2026';