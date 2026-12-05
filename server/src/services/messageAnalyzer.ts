import { config } from '../config.js';
import type { Channel, MessageAnalysisResult } from '../types/analysis.js';
import { analyzeMessageFallback } from './fallbackAnalyzer.js';
import { analyzeMessageWithGemini } from './geminiAnalyzer.js';

const GEMINI_TIMEOUT_MS = 12000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Gemini request timed out after ${ms}ms`));
    }, ms);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function analyzeMessage(
  message: string,
  channel: Channel,
): Promise<MessageAnalysisResult> {
  if (!config.geminiApiKey) {
    return analyzeMessageFallback(
      message,
      channel,
      'Gemini API key not configured on server',
    );
  }

  try {
    return await withTimeout(
      analyzeMessageWithGemini(message, channel),
      GEMINI_TIMEOUT_MS,
    );
  } catch (error) {
    const reason =
      error instanceof Error && error.message
        ? 'Gemini API unavailable or returned an invalid response'
        : 'Gemini API unavailable';
    return analyzeMessageFallback(message, channel, reason);
  }
}

