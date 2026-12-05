import {
  Ban,
  Building2,
  DownloadCloud,
  ExternalLink,
  KeyRound,
  Link2Off,
  PhoneCall,
  ShieldAlert,
} from 'lucide-react';

const SAFETY_RULES = [
  {
    icon: KeyRound,
    title: 'Never Share OTPs',
    detail:
      'No bank employee, customer-care agent, or police officer ever needs your OTP—not even to "cancel" a fraud transaction.',
  },
  {
    icon: Ban,
    title: 'Never Share UPI PINs or Banking Passwords',
    detail:
      'You NEVER need to enter a UPI PIN, ATM PIN, CVV, or netbanking password to receive cashback, refunds, or KYC updates.',
  },
  {
    icon: DownloadCloud,
    title: 'Never Install Unknown Apps on Request',
    detail:
      'Hang up immediately if a caller asks you to download AnyDesk, TeamViewer, QuickSupport, or any .apk file.',
  },
  {
    icon: Link2Off,
    title: 'Never Click Suspicious Links',
    detail:
      'Avoid links in urgent SMS or WhatsApp alerts. Shortened or lookalike links steal logins and card details.',
  },
  {
    icon: Building2,
    title: 'Verify Using Official Bank Channels',
    detail:
      'Always open your bank’s official app yourself, visit a branch, or call the official helpline printed on the back of your card.',
  },
  {
    icon: PhoneCall,
    title: 'Use Verified Contact Methods Only',
    detail:
      'Do not trust 10-digit mobile numbers sent in messages or found via random search ads claiming to be bank support.',
  },
];

export function SafetyAssistant() {
  return (
    <section
      id="safety-assistant"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-6 shadow-2xl sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Personal Banking Safety Assistant
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Golden Rules to Stay Safe From Bank Scams
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Share these simple habits with parents, grandparents, and friends so no
            scammer can pressure them into losing money.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SAFETY_RULES.map((rule) => {
            const Icon = rule.icon;
            return (
              <div
                key={rule.title}
                className="rounded-xl border border-navy-700 bg-navy-950/80 p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400 border border-gold-500/30">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">
                  {rule.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {rule.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Emergency Cybercrime Banner */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-red-500/50 bg-gradient-to-r from-red-950/60 via-navy-950 to-navy-950 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-400 border border-red-500/40">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Already Shared an OTP, Clicked a Link, or Lost Money?
              </h3>
              <p className="mt-1 text-sm text-slate-200">
                Act within the first minutes to freeze fraudulent transfers: call
                India&apos;s National Cybercrime Helpline{' '}
                <strong className="text-gold-400">1930</strong> immediately, block
                your card in your bank&apos;s official app, and file a report at{' '}
                <strong className="text-white">cybercrime.gov.in</strong>.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-400"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Call 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-navy-900 px-4 py-3 text-sm font-semibold text-gold-300 transition hover:bg-navy-800"
            >
              cybercrime.gov.in
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

