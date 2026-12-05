import type {
  Channel,
  HealthResponse,
  MessageAnalysisResult,
  UrlAnalysisResult,
} from '../types/api';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

function endpoint(path: string): string {
  return `${API_BASE}${path}`;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const details =
      data && Array.isArray(data.details) && data.details.length > 0
        ? data.details.join(' ')
        : data?.error || `Request failed with status ${response.status}`;
    throw new Error(details);
  }
  return data as T;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(endpoint('/api/health'));
  return parseJsonResponse<HealthResponse>(res);
}

export async function analyzeMessageApi(
  message: string,
  channel: Channel,
): Promise<MessageAnalysisResult> {
  const res = await fetch(endpoint('/api/analyze-message'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, channel }),
  });
  return parseJsonResponse<MessageAnalysisResult>(res);
}

export async function analyzeUrlApi(url: string): Promise<UrlAnalysisResult> {
  const res = await fetch(endpoint('/api/analyze-url'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  return parseJsonResponse<UrlAnalysisResult>(res);
}

