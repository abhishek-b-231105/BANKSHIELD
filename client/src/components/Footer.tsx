import { ShieldAlert } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-navy-800 bg-navy-950 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5 text-white font-semibold">
          <ShieldAlert className="h-5 w-5 text-gold-400" aria-hidden="true" />
          <span>BANKSHIELD</span>
          <span className="text-slate-500">·</span>
          <span className="text-xs font-normal text-slate-400">
            PromptWars x Quad Bengaluru · KYC &amp; Bank Scam Detection
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Privacy Notice: Submitted messages and URLs are not saved by default.
          Heuristic scores assist awareness and do not replace bank verification.
        </p>
      </div>
    </footer>
  );
}

