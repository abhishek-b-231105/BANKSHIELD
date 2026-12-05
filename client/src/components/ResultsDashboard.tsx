import type { ReactNode } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  HelpCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  MessageAnalysisResult,
  RiskLevel,
  SuspiciousPhrase,
} from '../types/api';

interface ResultsDashboardProps {
  analyzedMessage: string;
  result: MessageAnalysisResult;
  onReset: () => void;
}

const RISK_THEME: Record<
  RiskLevel,
  {
    badge: string;
    border: string;
    bg: string;
    meter: string;
    text: string;
    headline: string;
  }
> = {
  CRITICAL: {
    badge: 'bg-red-500/20 text-red-300 border-red-500/50',
    border: 'border-red-500/50',
    bg: 'bg-red-950/25',
    meter: 'text-red-400',
    text: 'text-red-300',
    headline: 'Critical Scam Danger — Do Not Interact',
  },
  HIGH: {
    badge: 'bg-red-500/15 text-red-300 border-red-500/40',
    border: 'border-red-500/40',
    bg: 'bg-red-950/20',
    meter: 'text-red-400',
    text: 'text-red-300',
    headline: 'High Scam Risk — Verify Through Official Channels',
  },
  MEDIUM: {
    badge: 'bg-gold-500/15 text-gold-300 border-gold-500/40',
    border: 'border-gold-500/40',
    bg: 'bg-gold-500/5',
    meter: 'text-gold-400',
    text: 'text-gold-300',
    headline: 'Medium Risk — Proceed With Caution',
  },
  LOW: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/20',
    meter: 'text-emerald-400',
    text: 'text-emerald-300',
    headline: 'Low Risk — No Major Scam Indicators Found',
  },
};

function renderHighlightedMessage(
  text: string,
  phrases: SuspiciousPhrase[],
): ReactNode {
  if (!phrases.length) {
    return <span>{text}</span>;
  }

  // Find non-overlapping matches (case-insensitive)
  interface Span {
    start: number;
    end: number;
    reason: string;
  }

  const lower = text.toLowerCase();
  const spans: Span[] = [];

  for (const item of phrases) {
    const target = item.phrase.trim().toLowerCase();
    if (!target) continue;
    let searchFrom = 0;
    while (searchFrom < lower.length) {
      const idx = lower.indexOf(target, searchFrom);
      if (idx === -1) break;
      const end = idx + target.length;
      const overlaps = spans.some(
        (s) => !(end <= s.start || idx >= s.end),
      );
      if (!overlaps) {
        spans.push({ start: idx, end, reason: item.reason });
      }
      searchFrom = end;
    }
  }

  if (spans.length === 0) {
    return <span>{text}</span>;
  }

  spans.sort((a, b) => a.start - b.start);

  const nodes: ReactNode[] = [];
  let cursor = 0;

  spans.forEach((span, index) => {
    if (span.start > cursor) {
      nodes.push(
        <span key={`plain-${index}`}>{text.slice(cursor, span.start)}</span>,
      );
    }
    nodes.push(
      <mark
        key={`hl-${index}`}
        title={span.reason}
        className="rounded bg-red-500/25 px-1 py-0.5 font-semibold text-gold-300 underline decoration-red-400 decoration-2 underline-offset-4"
      >
        {text.slice(span.start, span.end)}
      </mark>,
    );
    cursor = span.end;
  });

  if (cursor < text.length) {
    nodes.push(<span key="plain-tail">{text.slice(cursor)}</span>);
  }

  return nodes;
}

export function ResultsDashboard({
  analyzedMessage,
  result,
  onReset,
}: ResultsDashboardProps) {
  const theme = RISK_THEME[result.risk_level];
  const isLow = result.risk_level === 'LOW';

  return (
    <section
      id="analysis-results"
      aria-live="polite"
      className="mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      <div
        className={`rounded-2xl border ${theme.border} ${theme.bg} p-6 shadow-2xl sm:p-8`}
      >
        {/* Top Banner */}
        <div className="flex flex-col gap-6 border-b border-navy-800/80 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${theme.badge}`}
            >
              {isLow ? (
                <ShieldCheck className="h-8 w-8" aria-hidden="true" />
              ) : result.risk_level === 'MEDIUM' ? (
                <AlertTriangle className="h-8 w-8" aria-hidden="true" />
              ) : (
                <AlertOctagon className="h-8 w-8" aria-hidden="true" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${theme.badge}`}
                >
                  {result.risk_level} RISK
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-700 bg-navy-900 px-3 py-1 text-xs font-medium text-slate-200">
                  {result.analysis_source === 'gemini' ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                      Gemini AI Analysis
                    </>
                  ) : (
                    <>
                      <Cpu className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                      Rule-Based Fallback Engine
                    </>
                  )}
                </span>
              </div>

              <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                {theme.headline}
              </h3>
              <p className="mt-1 text-xs text-slate-400">{result.score_note}</p>
            </div>
          </div>

          {/* Score Gauge Box */}
          <div className="flex items-center gap-5 rounded-2xl border border-navy-700 bg-navy-950/90 px-5 py-4">
            <div className="text-center">
              <div className={`font-mono text-4xl font-extrabold ${theme.meter}`}>
                {result.risk_score}
                <span className="text-lg text-slate-400">/100</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Heuristic Risk Score
              </div>
            </div>

            <div className="h-12 w-px bg-navy-800" aria-hidden="true" />

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Confidence
              </div>
              <div className="mt-1 text-sm font-bold text-white">
                {result.confidence}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left Column: Highlighted Message + Phrase Explanations */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-navy-700 bg-navy-950/90 p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                Submitted Message (Suspicious Phrases Highlighted)
              </h4>
              <p className="mt-3 whitespace-pre-wrap break-words font-sans text-base leading-relaxed text-slate-100">
                {renderHighlightedMessage(
                  analyzedMessage,
                  result.suspicious_phrases,
                )}
              </p>
            </div>

            <div className="rounded-xl border border-navy-700 bg-navy-900/90 p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                Why This Message Was Flagged (Plain-English Explanation)
              </h4>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                {result.explanation}
              </p>

              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-navy-700 bg-navy-950/80 p-3 text-xs text-slate-300">
                <HelpCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-white">Confidence &amp; Limits:</strong>{' '}
                  {result.uncertainty_explanation}
                </span>
              </div>
            </div>

            {result.suspicious_phrases.length > 0 && (
              <div className="rounded-xl border border-navy-700 bg-navy-900/90 p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-400">
                  Highlighted Phrase Breakdown ({result.suspicious_phrases.length})
                </h4>
                <ul className="mt-3 space-y-3">
                  {result.suspicious_phrases.map((item, idx) => (
                    <li
                      key={`${item.phrase}-${idx}`}
                      className="rounded-lg border border-red-500/25 bg-navy-950/80 p-3.5"
                    >
                      <div className="font-mono text-xs font-bold text-gold-300">
                        &ldquo;{item.phrase}&rdquo;
                      </div>
                      <p className="mt-1 text-sm text-slate-300">{item.reason}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Detected Tactics + Recommended Actions */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-navy-700 bg-navy-900/90 p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                Detected Warning Signs
              </h4>
              {result.detected_tactics.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {result.detected_tactics.map((tactic) => (
                    <span
                      key={tactic}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-200"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                      {tactic}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  No phishing, KYC threat, or OTP/PIN scam tactics detected.
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gold-500/30 bg-navy-900/95 p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                Recommended Safety Steps
              </h4>
              <ul className="mt-3 space-y-2.5">
                {result.recommended_actions.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold-500/50 bg-navy-950 px-5 py-3.5 text-sm font-bold text-gold-400 transition hover:bg-gold-500 hover:text-navy-950 focus:outline-none focus:ring-2 focus:ring-gold-400"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Analyze Another Message
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

