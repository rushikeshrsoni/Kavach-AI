import { ScanSearch, Cpu, ShieldCheck, ArrowUpRight } from 'lucide-react';

const STEP_ICONS = [ScanSearch, Cpu, ShieldCheck];

export default function HowItWorks({ copy }) {
  return (
    <div className="relative z-10 border-t border-hairline/80 bg-obsidian">
      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mb-12 max-w-xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
            {copy.howItWorks.eyebrow}
          </p>
          <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.025em] text-ink-primary sm:text-[34px]">
            {copy.howItWorks.title}
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {copy.howItWorks.steps.map((step, index) => {
            const Icon = STEP_ICONS[index];
            return (
              <article
                key={step.num}
                className="group flex flex-col justify-between rounded-2xl border border-hairline bg-graphite p-6 transition-colors duration-200 hover:border-hairline-hover sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] tracking-wider text-ink-subtle">
                      {step.num}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian text-ink-muted transition-colors group-hover:text-ink-primary">
                      <Icon className="h-4 w-4" strokeWidth={1.6} />
                    </span>
                  </div>
                  <h3 className="mt-6 text-[17px] font-medium tracking-[-0.015em] text-ink-primary">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-ink-muted">
                    {step.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Concise 3-Point Safety Tips Strip */}
      <section
        id="safety-tips"
        className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-20 sm:px-8 sm:pb-24"
      >
        <div className="rounded-2xl border border-hairline bg-graphite/60 px-6 py-7 sm:px-8 sm:py-8">
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-hairline pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
              {copy.safety.label}
            </span>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-muted transition-colors hover:text-ink-primary"
            >
              <span>cybercrime.gov.in</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          </div>

          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            {copy.safety.tips.map((tip) => (
              <div key={tip.id}>
                <h3 className="text-[14.5px] font-medium text-ink-primary">
                  {tip.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
