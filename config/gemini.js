// config/gemini.js
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('[Gemini] GEMINI_API_KEY belum diisi di .env, chat memakai mode mock (data katalog saja).');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Gunakan model resmi yang aktif di Google AI Studio
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

module.exports = {
  genAI,
  MODEL_NAME,

  apiKey,
  fallbackModel: process.env.GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash-lite',
  useMock: process.env.GEMINI_MOCK === 'true' || !apiKey,
  fallbackToMock: process.env.GEMINI_FALLBACK_MOCK !== 'false',

  maxMessageLength: 500,
  maxReplyLength: 2000,
  maxProducts: 100,

  timeoutMs: 12000,
  maxRetries: 2,

  temperature: 0.2, // diturunkan ke 0.2 agar lebih patuh pada katalog & aturan
  maxOutputTokens: 1024, // cukup untuk batas maksimal ~120 kata
};