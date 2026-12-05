import { useState, type RefObject } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  SYNTHETIC_DEMO_SCENARIOS,
  type DemoScenario,
} from '../data/demoScenarios';
import type { Channel } from '../types/api';

interface MessageAnalyzerProps {
  message: string;
  channel: Channel;
  isLoading: boolean;
  apiError: string | null;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onMessageChange: (value: string) => void;
  onChannelChange: (channel: Channel) => void;
  onAnalyze: (overrideMessage?: string, overrideChannel?: Channel) => void;
  onClear: () => void;
}

const MAX_LENGTH = 4000;
const MIN_LENGTH = 10;

export function MessageAnalyzer({
  message,
  channel,
  isLoading,
  apiError,
  textareaRef,
  onMessageChange,
  onChannelChange,
  onAnalyze,
  onClear,
}: MessageAnalyzerProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setValidationError('Please paste a banking SMS or WhatsApp message to analyze.');
      return;
    }
    if (trimmed.length < MIN_LENGTH) {
      setValidationError(
        `Please enter at least ${MIN_LENGTH} characters so BANKSHIELD can evaluate the full context.`,
      );
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setValidationError(`Please keep the message under ${MAX_LENGTH} characters.`);
      return;
    }

    setValidationError(null);
    onAnalyze();
  };

  const handleSelectScenario = (scenario: DemoScenario) => {
    setValidationError(null);
    setActiveScenarioId(scenario.id);
    onMessageChange(scenario.message);
    onChannelChange(scenario.channel);
    onAnalyze(scenario.message, scenario.channel);
  };

  const handleTextChange = (value: string) => {
    setActiveScenarioId(null);
    if (validationError && value.trim().length >= MIN_LENGTH) {
      setValidationError(null);
    }
    onMessageChange(value);
  };

  return (
    <section
      id="message-analyzer"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="rounded-2xl border border-navy-700 bg-navy-900/95 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col gap-4 border-b border-navy-800 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
              AI &amp; Context Scam Scanner
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Analyze a Banking Message
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Paste any SMS or WhatsApp message claiming to be from a bank, UPI app,
              or KYC desk.
            </p>
          </div>

          <div
            className="inline-flex rounded-xl border border-navy-700 bg-navy-950 p-1"
            role="group"
            aria-label="Message type selector"
          >
            <button
              type="button"
              onClick={() => onChannelChange('SMS')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                channel === 'SMS'
                  ? 'bg-gold-500 text-navy-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              SMS
            </button>
            <button
              type="button"
              onClick={() => onChannelChange('WhatsApp')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                channel === 'WhatsApp'
                  ? 'bg-gold-500 text-navy-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </button>
          </div>
        </div>

        {/* Synthetic Demo Scenarios */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Try Synthetic Demo Scenarios (Auto-Analyzes)
            </span>
            <span className="text-xs text-slate-400">
              All examples below are synthetic test messages
            </span>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {SYNTHETIC_DEMO_SCENARIOS.map((scenario) => {
              const isSelected = activeScenarioId === scenario.id;
              const isSafe = scenario.expectedTone === 'safe';
              return (
                <button
                  key={scenario.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSelectScenario(scenario)}
                  className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:opacity-60 ${
                    isSelected
                      ? 'border-gold-400 bg-navy-800 shadow-md shadow-gold-500/10'
                      : 'border-navy-700 bg-navy-950/70 hover:border-gold-500/50 hover:bg-navy-850'
                  }`}
                >
                  <span
                    className={`inline-block w-fit rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                      isSafe
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-red-500/15 text-red-300 border border-red-500/30'
                    }`}
                  >
                    {scenario.badge}
                  </span>
                  <span className="mt-2 text-xs font-semibold text-white group-hover:text-gold-400">
                    {scenario.label}
                  </span>
                  <span className="mt-1 text-[11px] text-slate-400">
                    Channel: {scenario.channel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Input Form */}
        <form onSubmit={handleFormSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="scam-message-input"
              className="block text-sm font-semibold text-slate-200"
            >
              Suspicious {channel} Message Text
            </label>
            <textarea
              ref={textareaRef}
              id="scam-message-input"
              rows={5}
              maxLength={MAX_LENGTH}
              value={message}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder={`Paste the ${channel} message here (for example: "URGENT: Your bank KYC has expired. Update at...")`}
              className="mt-2 w-full rounded-xl border border-navy-700 bg-navy-950 p-4 text-base text-white placeholder-slate-500 transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Privacy-first: messages are analyzed in memory and never saved.
              </span>
              <span className="font-mono">
                {message.length} / {MAX_LENGTH} chars
              </span>
            </div>
          </div>

          {(validationError || apiError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <span>{validationError || apiError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-base font-bold text-navy-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  Analyzing Context...
                </>
              ) : (
                <>Analyze Message</>
              )}
            </button>

            {message.length > 0 && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setValidationError(null);
                  setActiveScenarioId(null);
                  onClear();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-navy-700 bg-navy-950 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear Text
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

