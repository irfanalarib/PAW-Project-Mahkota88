// tests/integration/products.test.js
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const request = require('supertest');
const app = require('../../app');
const sequelize = require('../../config/database');
const { adminValid, produkDummy } = require('../fixtures/testData');

describe('Integration Test - Katalog Produk (/api/produk)', () => {
  let adminCookie;
  let createdId;

  beforeAll(async () => {
    await sequelize.authenticate();
    await sequelize.sync();

    const loginRes = await request(app)
      .post('/admin/login')
      .type('form')
      .send(adminValid);
    adminCookie = loginRes.headers['set-cookie'];
  });

  afterAll(async () => {
    if (createdId) {
      await request(app)
        .delete(`/api/produk/${createdId}`)
        .set('Cookie', adminCookie);
    }
  });

  it('GET /api/produk mengembalikan daftar kopi (200)', async () => {
    const res = await request(app).get('/api/produk');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /api/produk tanpa cookie admin ditolak (401)', async () => {
    const res = await request(app).post('/api/produk').send(produkDummy);
    expect(res.statusCode).toBe(401);
  });

  it('CRUD lengkap /api/produk dengan sesi admin berhasil', async () => {
    const resCreate = await request(app)
      .post('/api/produk')
      .set('Cookie', adminCookie)
      .send(produkDummy);

    expect(resCreate.statusCode).toBe(201);
    createdId = resCreate.body.data.id;

    const resUpdate = await request(app)
      .put(`/api/produk/${createdId}`)
      .set('Cookie', adminCookie)
      .send({ stok: 4 });

    expect(resUpdate.statusCode).toBe(200);
    expect(resUpdate.body.data.stok).toBe(4);

    const resDelete = await request(app)
      .delete(`/api/produk/${createdId}`)
      .set('Cookie', adminCookie);

    expect(resDelete.statusCode).toBe(200);
    createdId = null;
  });
});