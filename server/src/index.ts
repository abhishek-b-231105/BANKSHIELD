import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();

app.listen(config.port, () => {
  const mode = config.geminiApiKey
    ? 'Gemini AI + Rule-Based Fallback'
    : 'Rule-Based Fallback (no GEMINI_API_KEY set)';
  console.log(`BANKSHIELD API listening on http://localhost:${config.port} [${mode}]`);
});

