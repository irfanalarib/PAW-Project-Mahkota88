// config/gemini.js
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('[Gemini] GEMINI_API_KEY belum diisi di .env, chat memakai mode mock (data katalog saja).');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Gunakan model ringan & cepat sesuai rekomendasi API Google AI Studio
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

module.exports = {
  genAI,
  MODEL_NAME,

  apiKey,
  fallbackModel: process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.8-flash',
  useMock: process.env.GEMINI_MOCK === 'true' || !apiKey,
  fallbackToMock: process.env.GEMINI_FALLBACK_MOCK !== 'false',

  maxMessageLength: 500,
  maxReplyLength: 2000,
  maxProducts: 100,

  timeoutMs: 8000, // 8 detik per percobaan
  maxRetries: 1,   // 1x di model utama (3.5-flash-lite), lalu langsung pindah ke fallback (3.8-flash)

  temperature: 0.2,
  maxOutputTokens: 300,
};