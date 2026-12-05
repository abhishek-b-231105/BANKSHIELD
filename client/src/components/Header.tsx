import { ShieldAlert, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import type { HealthResponse } from '../types/api';

interface HeaderProps {
  health: HealthResponse | null;
  healthError: boolean;
  onNavigate: (sectionId: string) => void;
}

export function Header({ health, healthError, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-700/80 bg-navy-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-gold-400 rounded-lg"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 border border-gold-500/40 text-gold-400 shadow-lg shadow-gold-500/10">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-wider text-white">
              BANK<span className="text-gold-400">SHIELD</span>
            </span>
            <span className="block text-[11px] font-medium text-slate-300">
              Don&apos;t Trust. Verify. Stay Protected.
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => onNavigate('message-analyzer')}
            className="hover:text-gold-400 transition-colors"
          >
            Message Analyzer
          </button>
          <button
            type="button"
            onClick={() => onNavigate('url-checker')}
            className="hover:text-gold-400 transition-colors"
          >
            URL Checker
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="hover:text-gold-400 transition-colors"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onNavigate('safety-assistant')}
            className="hover:text-gold-400 transition-colors"
          >
            Safety Guide
          </button>
        </nav>

        <div className="flex items-center gap-2">
          {healthError ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              API Offline
            </span>
          ) : health ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-navy-800 px-3 py-1 text-xs font-medium text-slate-200"
              title={
                health.ai_mode === 'gemini_with_fallback'
                  ? 'Gemini AI active with Rule-Based Fallback ready'
                  : 'Running on Rule-Based Fallback Engine (no Gemini key required)'
              }
            >
              {health.ai_mode === 'gemini_with_fallback' ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Wifi className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {health.ai_mode === 'gemini_with_fallback'
                  ? 'Gemini AI + Fallback'
                  : 'Fallback Engine Active'}
              </span>
              <span className="sm:hidden">Ready</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-700 bg-navy-800 px-3 py-1 text-xs text-slate-400">
              Checking API...
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

