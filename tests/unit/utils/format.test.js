// tests/unit/utils/format.test.js
import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { formatRupiah, timestamp } = require('../../../utils/format');

describe('Unit Test - Utils (format.js)', () => {
  it('formatRupiah() memformat angka ribuan menjadi format mata uang Rupiah', () => {
    const hasil = formatRupiah(85000).replace(/\s/g, ' ');
    expect(hasil).toBe('Rp 85.000');
  });

  it('formatRupiah() mengembalikan Rp 0 untuk nilai 0', () => {
    const hasil = formatRupiah(0).replace(/\s/g, ' ');
    expect(hasil).toBe('Rp 0');
  });

  it('timestamp() mengembalikan string waktu format ISO 8601 yang valid', () => {
    const waktu = timestamp();
    expect(typeof waktu).toBe('string');
    expect(new Date(waktu).toISOString()).toBe(waktu);
  });
});