import { useState, type RefObject } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  GlobeLock,
  Info,
  Link2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SYNTHETIC_DEMO_URLS } from '../data/demoScenarios';
import { analyzeUrlApi } from '../services/apiClient';
import type { RiskLevel, UrlAnalysisResult } from '../types/api';

interface UrlSafetyCheckerProps {
  inputRef: RefObject<HTMLInputElement | null>;
}

const RISK_BADGE: Record<RiskLevel, string> = {
  CRITICAL: 'border-red-500/50 bg-red-500/20 text-red-300',
  HIGH: 'border-red-500/40 bg-red-500/15 text-red-300',
  MEDIUM: 'border-gold-500/40 bg-gold-500/15 text-gold-300',
  LOW: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

export function UrlSafetyChecker({ inputRef }: UrlSafetyCheckerProps) {
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);

  const inspectUrl = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (trimmed.length < 4) {
      setError('Please paste a valid URL or domain name to check.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const data = await analyzeUrlApi(trimmed);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not inspect URL. Make sure the backend server is running.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void inspectUrl(urlInput);
  };

  return (
    <section
      id="url-checker"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="rounded-2xl border border-navy-700 bg-navy-900/95 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col gap-3 border-b border-navy-800 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Offline Link Inspection
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              URL Safety Checker
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Paste a suspicious link from an SMS or WhatsApp message to inspect its
              structure safely—without ever opening the website.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-gold-500/30 bg-navy-950 px-3.5 py-2 text-xs font-semibold text-gold-300">
            <GlobeLock className="h-4 w-4 text-gold-400" aria-hidden="true" />
            Never Opens or Visits Links
          </div>
        </div>

        {/* Synthetic URL Examples */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Synthetic Demo Links (Click to Inspect):
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SYNTHETIC_DEMO_URLS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setUrlInput(sample.url);
                  void inspectUrl(sample.url);
                }}
                title={sample.note}
                className="rounded-lg border border-navy-700 bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-gold-500/50 hover:text-gold-400 disabled:opacity-50"
              >
                [SYNTHETIC] {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label
            htmlFor="url-safety-input"
            className="block text-sm font-semibold text-slate-200"
          >
            Paste Suspicious URL
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Link2
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="url-safety-input"
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Example: http://sbi-kyc.verify-account.xyz/login"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 py-3.5 pl-10 pr-4 font-mono text-sm text-white placeholder-slate-500 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 transition hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Inspecting...
                </>
              ) : (
                'Check URL Safely'
              )}
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-navy-700 bg-navy-950/70 p-3.5 text-xs text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
          <span>
            <strong className="text-white">Safety Limitation:</strong> URL pattern
            analysis inspects only the text structure of a link (HTTPS, IP hosts,
            subdomains, lookalike domains, and parameters). It cannot guarantee that
            any website is safe.
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mt-6 rounded-xl border border-navy-700 bg-navy-950/90 p-5">
            <div className="flex flex-col gap-4 border-b border-navy-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${RISK_BADGE[result.risk_level]}`}
                  >
                    {result.risk_level} RISK ({result.risk_score}/100)
                  </span>
                  <span className="rounded bg-navy-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                    {result.protocol}
                  </span>
                </div>
                <p className="mt-2 truncate font-mono text-xs text-slate-300">
                  Host: <strong className="text-white">{result.hostname}</strong>
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm font-medium text-slate-200">
              {result.summary}
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {result.findings.map((finding) => (
                <div
                  key={finding.check}
                  className="rounded-lg border border-navy-800 bg-navy-900 p-3.5"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    {finding.status === 'safe' ? (
                      <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : finding.status === 'warning' ? (
                      <AlertTriangle className="h-4 w-4 text-gold-400" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 text-red-400" aria-hidden="true" />
                    )}
                    <span
                      className={
                        finding.status === 'safe'
                          ? 'text-emerald-300'
                          : finding.status === 'warning'
                            ? 'text-gold-300'
                            : 'text-red-300'
                      }
                    >
                      {finding.check}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {finding.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-gold-500/30 bg-gold-500/10 p-3 text-xs text-gold-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <span>{result.safety_disclaimer}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

