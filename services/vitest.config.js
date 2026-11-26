// vitest.config.js
const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup/test-setup.js'],
    clearMocks: true,
    restoreMocks: true,
    fileParallelism: false, // Mencegah bentrok transaksi database saat integration test berjalan
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['controllers/**', 'services/**', 'utils/**', 'middlewares/**'],
    },
  },
});