import { z } from 'zod';

export const ChannelSchema = z.enum(['SMS', 'WhatsApp']);
export type Channel = z.infer<typeof ChannelSchema>;

export const RiskLevelSchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const ConfidenceLevelSchema = z.enum(['LOW', 'MEDIUM', 'HIGH']);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

export const AnalyzeMessageRequestSchema = z.object({
  message: z
    .string({ required_error: 'Message text is required.' })
    .trim()
    .min(10, 'Please enter at least 10 characters so BANKSHIELD can evaluate the full context.')
    .max(4000, 'Message is too long. Please keep it under 4,000 characters.'),
  channel: ChannelSchema.default('SMS'),
});

export type AnalyzeMessageRequest = z.infer<typeof AnalyzeMessageRequestSchema>;

export const SuspiciousPhraseSchema = z.object({
  phrase: z.string().min(1).max(240),
  reason: z.string().min(1).max(500),
});

export type SuspiciousPhrase = z.infer<typeof SuspiciousPhraseSchema>;

export const GeminiMessageOutputSchema = z.object({
  risk_score: z.number().min(0).max(100),
  risk_level: RiskLevelSchema,
  detected_tactics: z.array(z.string().min(1).max(160)).max(15),
  suspicious_phrases: z.array(SuspiciousPhraseSchema).max(12),
  explanation: z.string().min(10).max(1500),
  recommended_actions: z.array(z.string().min(5).max(300)).min(1).max(8),
  confidence: ConfidenceLevelSchema,
  uncertainty_explanation: z.string().min(10).max(800),
});

export type GeminiMessageOutput = z.infer<typeof GeminiMessageOutputSchema>;

export const MessageAnalysisResultSchema = GeminiMessageOutputSchema.extend({
  analysis_source: z.enum(['gemini', 'rule_based_fallback']),
  score_note: z.string(),
});

export type MessageAnalysisResult = z.infer<typeof MessageAnalysisResultSchema>;

export const AnalyzeUrlRequestSchema = z.object({
  url: z
    .string({ required_error: 'A URL is required.' })
    .trim()
    .min(4, 'Please enter a valid URL or domain to inspect.')
    .max(2048, 'URL exceeds maximum supported length of 2,048 characters.'),
});

export type AnalyzeUrlRequest = z.infer<typeof AnalyzeUrlRequestSchema>;

export const UrlFindingSchema = z.object({
  check: z.string(),
  status: z.enum(['safe', 'warning', 'danger']),
  detail: z.string(),
});

export type UrlFinding = z.infer<typeof UrlFindingSchema>;

export const UrlAnalysisResultSchema = z.object({
  normalized_url: z.string(),
  hostname: z.string(),
  protocol: z.string(),
  risk_score: z.number().int().min(0).max(100),
  risk_level: RiskLevelSchema,
  findings: z.array(UrlFindingSchema),
  summary: z.string(),
  safety_disclaimer: z.string(),
});

export type UrlAnalysisResult = z.infer<typeof UrlAnalysisResultSchema>;

