// tests/integration/orders.test.js
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const request = require('supertest');
const app = require('../../app');
const sequelize = require('../../config/database');
const { adminValid, produkDummy, orderDummy } = require('../fixtures/testData');

describe('Integration Test - Guest Checkout & Verifikasi Pesanan (/api/orders)', () => {
  let adminCookie;
  let produkId;
  let orderIdDb;
  let orderKode;

  beforeAll(async () => {
    await sequelize.authenticate();
    await sequelize.sync();

    const loginRes = await request(app)
      .post('/admin/login')
      .type('form')
      .send(adminValid);
    adminCookie = loginRes.headers['set-cookie'];

    const resProduk = await request(app)
      .post('/api/produk')
      .set('Cookie', adminCookie)
      .send({ ...produkDummy, stok: 5, harga: 60000 });
    produkId = resProduk.body.data.id;
  });

  afterAll(async () => {
    if (orderIdDb) {
      await sequelize.query('DELETE FROM orders WHERE id = :id', {
        replacements: { id: orderIdDb },
      });
    }
    if (produkId) {
      await request(app)
        .delete(`/api/produk/${produkId}`)
        .set('Cookie', adminCookie);
    }
  });

  it('POST /api/orders membuat Order ID (#ORD-XXXX), menghitung total asli, dan mengurangi stok', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({
        ...orderDummy,
        items: [{ produk_id: produkId, qty: 2 }],
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.order_id).toMatch(/^#ORD-[A-Z0-9]{4}$/);
    expect(res.body.data.total_harga).toBe(120000);

    orderIdDb = res.body.data.id;
    orderKode = res.body.data.order_id;

    const cekStok = await request(app).get(`/api/produk/${produkId}`);
    expect(cekStok.body.stok).toBe(3);
  });

  it('Admin dapat memverifikasi Order ID & mengubah status pesanan', async () => {
    const kodeTanpaPagar = orderKode.replace('#', '');
    const resCek = await request(app)
      .get(`/api/orders/${kodeTanpaPagar}`)
      .set('Cookie', adminCookie);

    expect(resCek.statusCode).toBe(200);
    expect(resCek.body.order_id).toBe(orderKode);

    const resStatus = await request(app)
      .put(`/api/orders/${orderIdDb}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'Selesai' });

    expect(resStatus.statusCode).toBe(200);
    expect(resStatus.body.data.status).toBe('Selesai');
  });
});