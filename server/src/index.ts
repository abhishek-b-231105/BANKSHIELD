import express from 'express';
import { createApp } from './application.js';
import { config } from './config.js';

const app = createApp();

// Keep Express module reference visible for Vercel's Express framework detector
void express;

if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    const mode = config.geminiApiKey
      ? 'Gemini AI + Rule-Based Fallback'
      : 'Rule-Based Fallback (no GEMINI_API_KEY set)';
    console.log(`BANKSHIELD API listening on http://localhost:${config.port} [${mode}]`);
  });
}

export default app;

