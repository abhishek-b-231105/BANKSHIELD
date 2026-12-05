import { ClipboardPaste, Cpu, ShieldCheck } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: ClipboardPaste,
    title: 'Paste the Message or Link',
    description:
      'Copy the suspicious SMS or WhatsApp text (or try one of our labeled synthetic demo examples) and choose the message channel.',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'Context-Aware Risk Analysis',
    description:
      'BANKSHIELD checks the full context—not just single keywords—using Google Gemini AI with an automatic rule-based fallback engine.',
  },
  {
    step: '03',
    icon: ShieldCheck,
    title: 'Review Red Flags & Act Safely',
    description:
      'See the 0–100 heuristic risk score, highlighted suspicious phrases, plain-English reasoning, and clear safety steps before responding.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-navy-800 bg-navy-900/50 py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
            How BANKSHIELD Works
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Three Simple Steps Before You Click or Reply
          </h2>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            Designed in clear, everyday language so anyone can verify a suspicious
            banking message in seconds.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-navy-700 bg-navy-900 p-6 transition hover:border-gold-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400 border border-gold-500/30">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-sm font-bold text-gold-400/70">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

