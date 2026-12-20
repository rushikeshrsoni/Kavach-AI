import { CheckCircle2, ShieldAlert, PhoneCall } from 'lucide-react';
import ScannerTabs from './ScannerTabs';
import LiveStatsStrip from './LiveStatsStrip';
import DisclaimerBar from './DisclaimerBar';

const STRIP_ICONS = [CheckCircle2, ShieldAlert, PhoneCall];

export default function HeroScanner({ copy, language, refreshToken, onDataChanged }) {
  return (
    <section
      id="scanner"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-between overflow-x-clip px-5 pb-8 pt-12 sm:px-8 sm:pt-16"
    >
      {/* Decorative warm stone/champagne atmospheric horizon (Mercury-inspired).
          Feathered multi-stop radial/elliptical glow on z-0 with pointer-events-none. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="horizon-backdrop absolute inset-0" />
        <div className="horizon-rays absolute inset-x-0 top-0 h-[680px]" />
        <div className="horizon-crest absolute left-1/2 top-[290px] h-[140px] w-[760px] -translate-x-1/2 rounded-full sm:top-[300px] sm:w-[980px]" />
        <div className="horizon-arc absolute left-1/2 top-[330px] h-[940px] w-[1760px] -translate-x-1/2 rounded-[50%] sm:top-[342px] sm:w-[2160px]" />
      </div>

      {/* Main Centered Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <h1 className="max-w-[700px] text-[clamp(2.2rem,4.6vw,3.95rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-ink-primary [text-wrap:balance]">
          {copy.hero.headline}
        </h1>

        <p className="mt-4 max-w-[580px] text-[15px] leading-[1.55] tracking-[-0.005em] text-ink-muted sm:text-[16.5px]">
          {copy.hero.subtitle}
        </p>

        <div className="mt-9 w-full sm:mt-10">
          <ScannerTabs
            copy={copy}
            language={language}
            onDataChanged={onDataChanged}
          />
        </div>

        {/* Live SQLite Activity & Stats Strip */}
        <LiveStatsStrip
          copy={copy}
          refreshToken={refreshToken}
          onDataChanged={onDataChanged}
        />

        {/* Compact 3-item status strip directly below scanner */}
        <div
          aria-label={copy.hero.readinessLabel}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[12px] text-ink-muted sm:mt-7 sm:gap-x-8"
        >
          {copy.hero.readinessStrip.map((item, idx) => {
            const Icon = STRIP_ICONS[idx];
            return (
              <div
                key={item}
                className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-[11.5px] tracking-[0.02em] text-ink-muted"
              >
                <Icon
                  className="h-3.5 w-3.5 text-champagne/80"
                  strokeWidth={1.6}
                />
                <span>{item}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Slim Disclaimer Bar */}
      <div className="relative z-10 mt-10 w-full">
        <DisclaimerBar text={copy.disclaimer} />
      </div>
    </section>
  );
}
