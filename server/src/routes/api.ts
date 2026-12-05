import { Router } from 'express';
import { config } from '../config.js';
import {
  AnalyzeMessageRequestSchema,
  AnalyzeUrlRequestSchema,
} from '../types/analysis.js';
import { analyzeMessage } from '../services/messageAnalyzer.js';
import { analyzeUrlSafety } from '../services/urlAnalyzer.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'BANKSHIELD API',
    ai_mode: config.geminiApiKey ? 'gemini_with_fallback' : 'rule_based_fallback',
    privacy_mode: 'stateless_no_storage',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.post('/analyze-message', async (req, res, next) => {
  try {
    const parsed = AnalyzeMessageRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation error',
        details: parsed.error.issues.map((issue) => issue.message),
      });
      return;
    }

    const { message, channel } = parsed.data;
    const result = await analyzeMessage(message, channel);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/analyze-url', (req, res, next) => {
  try {
    const parsed = AnalyzeUrlRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation error',
        details: parsed.error.issues.map((issue) => issue.message),
      });
      return;
    }

    const result = analyzeUrlSafety(parsed.data.url);
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: 'Invalid URL',
        details: [error.message],
      });
      return;
    }
    next(error);
  }
});

