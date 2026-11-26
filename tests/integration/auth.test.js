// tests/integration/auth.test.js
import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const request = require('supertest');
const app = require('../../app');
const { adminValid, adminSalah } = require('../fixtures/testData');

describe('Integration Test - Autentikasi & Proteksi Admin', () => {
  it('GET /admin/login harus menampilkan halaman form login (200)', async () => {
    const res = await request(app).get('/admin/login');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Dashboard Pengelola');
  });

  it('POST /admin/login dengan password salah harus gagal (401)', async () => {
    const res = await request(app)
      .post('/admin/login')
      .type('form')
      .send(adminSalah);

    expect(res.statusCode).toBe(401);
    expect(res.text).toContain('Username atau password admin salah');
  });

  it('POST /admin/login dengan kredensial benar harus redirect ke /admin/produk (302) dan set cookie', async () => {
    const res = await request(app)
      .post('/admin/login')
      .type('form')
      .send(adminValid);

    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/admin/produk');
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('GET /admin/produk tanpa login harus diarahkan kembali ke /admin/login (302)', async () => {
    const res = await request(app).get('/admin/produk');
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/admin/login');
  });
});