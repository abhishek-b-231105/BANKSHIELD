import dotenv from 'dotenv';

dotenv.config();

const rawOrigins = process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173';

export const config = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  allowedOrigins: rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  geminiApiKey: (process.env.GEMINI_API_KEY ?? '').trim(),
  geminiModel: (process.env.GEMINI_MODEL ?? 'gemini-2.5-flash').trim(),
} as const;

