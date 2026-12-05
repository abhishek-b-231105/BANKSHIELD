# BANKSHIELD – AI-Powered Bank Scam Detection System

**Tagline:** *Don't Trust. Verify. Stay Protected.*  
**Challenge Stage:** THE APPROACH | **Category:** KYC AND BANK SCAMS (PromptWars x Quad Bengaluru)

BANKSHIELD helps students, elderly citizens, and everyday smartphone users detect fraudulent KYC alerts, fake bank impersonation, OTP/PIN phishing, and suspicious links before losing money or personal data.

---

## Architecture

- **`client/`**: React + Vite + TypeScript + Tailwind CSS + Lucide React (Vercel-ready)
- **`server/`**: Node.js + Express + TypeScript + Google Gemini API (`@google/genai`) + Zod validation + Rate limiting + Rule-based fallback detection

### Key Security & Privacy Controls
- **API Key Isolation**: `GEMINI_API_KEY` lives strictly in `server/.env` and is never exposed to frontend code.
- **Automatic Fallback**: Works immediately even without a Gemini API key or when Gemini is unavailable, clearly labeling `rule_based_fallback` vs `gemini`.
- **Stateless Privacy**: Submitted messages and URLs are analyzed in memory and never stored by default.
- **Prompt-Injection Defense**: Untrusted messages are wrapped inside strict delimiters and system instructions prevent instruction hijacking.
- **Safe URL Inspection**: The URL Safety Checker inspects structural patterns only and never opens or fetches submitted links.

---

## Quick Start (Local Development)

1. Install dependencies (if not already installed):
   ```bash
   npm run install:all
   ```
2. Configure environment files (optional — works out of the box in Rule-Based Fallback mode):
   - Copy `server/.env.example` to `server/.env` and optionally add your `GEMINI_API_KEY`.
   - Copy `client/.env.example` to `client/.env` (leave `VITE_API_URL` empty to use the Vite `/api` proxy).
3. Run both frontend and backend:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

---

## Build & Typecheck

```bash
npm run typecheck
npm run build
```

---

## Deployment (Two Vercel Projects)

- **Backend (`server/`) on Vercel**:
  - Root directory: `server`
  - Framework preset: `Express`
  - Env vars: `ALLOWED_ORIGINS` (your deployed frontend URL), `GEMINI_API_KEY` (optional), `GEMINI_MODEL=gemini-2.5-flash`
- **Frontend (`client/`) on Vercel**:
  - Root directory: `client`
  - Framework preset: `Vite`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Env var: `VITE_API_URL=https://<your-vercel-backend-domain>`

