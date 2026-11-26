// tests/unit/services/gemini.service.test.js
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ProdukModel = require('../../../models/produkModel');
const { buildSystemInstruction } = require('../../../services/gemini.service');

describe('Unit Test - Service (gemini.service.js - Tanpa Database)', () => {
  it('buildSystemInstruction() menyuntikkan katalog produk dan aturan guardrail ke prompt sistem', async () => {
    vi.spyOn(ProdukModel, 'getAll').mockResolvedValue([
      {
        id: 1,
        nama: 'Gayo Aceh',
        asal: 'Aceh Tengah',
        roast: 'Medium',
        notes: ['Cokelat', 'Rempah'],
        harga: 85000,
        berat: '200 gr',
        stok: 10,
      },
    ]);

    const prompt = await buildSystemInstruction();

    expect(prompt).toContain('Asisten Mahkota');
    expect(prompt).toContain('Gayo Aceh');
    expect(prompt).toContain('Aceh Tengah');
    expect(prompt).toContain('Cokelat, Rempah');
    expect(prompt).toContain('tersedia (stok: 10)');
  });
});