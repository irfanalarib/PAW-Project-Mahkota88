// tests/unit/controllers/orderController.test.js
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const OrderController = require('../../../controllers/orderController');
const OrderModel = require('../../../models/orderModel');

function buatMockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe('Unit Test - Controller (orderController.js - Tanpa Database)', () => {
  it('buat() harus menolak request (400) jika nama_pembeli kosong', async () => {
    const req = {
      body: {
        nama_pembeli: '',
        no_wa: '08123456789',
        alamat: 'Yogyakarta',
        items: [{ produk_id: 1, qty: 1 }],
      },
    };
    const res = buatMockRes();

    await OrderController.buat(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      pesan: 'Nama pembeli wajib diisi',
    });
  });

  it('buat() harus mengembalikan 201 dan data pesanan saat input valid (Mock OrderModel)', async () => {
    const mockPesanan = {
      id: 1,
      order_id: '#ORD-9A1B',
      nama_pembeli: 'Gibran',
      total_harga: 85000,
    };

    vi.spyOn(OrderModel, 'buatPesanan').mockResolvedValue(mockPesanan);

    const req = {
      body: {
        nama_pembeli: 'Gibran',
        no_wa: '08123456789',
        alamat: 'Yogyakarta',
        items: [{ produk_id: 1, qty: 1 }],
      },
    };
    const res = buatMockRes();

    await OrderController.buat(req, res);

    expect(OrderModel.buatPesanan).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      status: 'sukses',
      pesan: 'Pesanan berhasil dibuat',
      data: mockPesanan,
    });
  });
});