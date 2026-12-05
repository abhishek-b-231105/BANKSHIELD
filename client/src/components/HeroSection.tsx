import { ArrowRight, Link2, Lock, PhoneCall, ShieldAlert, ShieldCheck } from 'lucide-react';

interface HeroSectionProps {
  onStartAnalysis: () => void;
  onOpenUrlChecker: () => void;
}

export function HeroSection({
  onStartAnalysis,
  onOpenUrlChecker,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-navy-800 bg-gradient-to-b from-navy-900 via-navy-950 to-navy-950 cyber-grid"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-400">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              The Approach · KYC &amp; Bank Scam Defense
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
              Don&apos;t Trust. <span className="text-gold-400">Verify.</span>{' '}
              Stay Protected.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Fake KYC warnings, urgent account-blocking threats, and phishing links
              trick students, elderly citizens, and everyday smartphone users into
              sharing OTPs, UPI PINs, or remote access. Paste any suspicious SMS,
              WhatsApp message, or link below to inspect it safely before taking action.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onStartAnalysis}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-base font-bold text-navy-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-2 focus:ring-offset-navy-950"
              >
                Start Analysis
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenUrlChecker}
                className="inline-flex items-center gap-2 rounded-xl border border-navy-700 bg-navy-850 px-5 py-3.5 text-base font-semibold text-white transition hover:border-gold-500/50 hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400"
              >
                <Link2 className="h-5 w-5 text-gold-400" aria-hidden="true" />
                Check a Suspicious URL
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-6 shadow-2xl">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gold-400">
                Why Fake KYC &amp; Bank Scams Are Dangerous
              </h2>
              <ul className="mt-4 space-y-4 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-400">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="text-white">Panic &amp; Fake Deadlines:</strong>{' '}
                    Scammers claim your bank account or PAN KYC will be blocked
                    within hours so you act without thinking.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="text-white">OTP, PIN &amp; App Traps:</strong>{' '}
                    Links and fake support callers trick victims into entering OTPs,
                    UPI PINs, or installing remote-access apps like AnyDesk.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="text-white">Built for Privacy:</strong>{' '}
                    BANKSHIELD never stores your submitted messages and never opens
                    suspicious links.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-400">
                    <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="text-white">Emergency Helpline:</strong>{' '}
                    Lost money? Call{' '}
                    <strong className="text-gold-400">1930</strong> immediately or
                    visit{' '}
                    <span className="underline decoration-gold-500/60">
                      cybercrime.gov.in
                    </span>
                    .
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

