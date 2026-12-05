export type Channel = 'SMS' | 'WhatsApp';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SuspiciousPhrase {
  phrase: string;
  reason: string;
}

export interface MessageAnalysisResult {
  risk_score: number;
  risk_level: RiskLevel;
  detected_tactics: string[];
  suspicious_phrases: SuspiciousPhrase[];
  explanation: string;
  recommended_actions: string[];
  confidence: ConfidenceLevel;
  uncertainty_explanation: string;
  analysis_source: 'gemini' | 'rule_based_fallback';
  score_note: string;
}

export interface UrlFinding {
  check: string;
  status: 'safe' | 'warning' | 'danger';
  detail: string;
}

export interface UrlAnalysisResult {
  normalized_url: string;
  hostname: string;
  protocol: string;
  risk_score: number;
  risk_level: RiskLevel;
  findings: UrlFinding[];
  summary: string;
  safety_disclaimer: string;
}

export interface HealthResponse {
  status: string;
  service: string;
  ai_mode: 'gemini_with_fallback' | 'rule_based_fallback';
  privacy_mode: string;
  timestamp: string;
}

