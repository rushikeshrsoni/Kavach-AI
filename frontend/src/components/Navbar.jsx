import { useState } from 'react';
import { Shield, Menu, X } from 'lucide-react';

const LANGUAGES = ['EN', 'HI', 'MR'];

export default function Navbar({ language, onLanguageChange, copy }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#scanner', label: copy.nav.scanner },
    { href: '#how-it-works', label: copy.nav.howItWorks },
    { href: '#safety-tips', label: copy.nav.safetyTips },
  ];

  const handleStartScan = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    const scannerEl = document.getElementById('scanner');
    if (scannerEl) {
      scannerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      const inputEl = document.getElementById('scanner-primary-input');
      if (inputEl) inputEl.focus({ preventScroll: true });
    }, 450);
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-hairline/40 bg-obsidian/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 sm:px-8">
        {/* Left: Minimal geometric Shield + KAVACH AI wordmark */}
        <a
          href="#scanner"
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-ink-primary transition-opacity hover:opacity-90"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-champagne/25 bg-graphite">
            <Shield className="h-[15px] w-[15px] text-champagne" strokeWidth={1.75} />
          </span>
          <span className="text-[13px] font-semibold uppercase tracking-[0.18em] text-ink-primary">
            {copy.nav.brand}
          </span>
        </a>

        {/* Center: 3 clean single-line navigation links */}
        <nav
          aria-label={copy.nav.primaryLabel}
          className="hidden items-center gap-9 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-[13.5px] font-normal tracking-[-0.005em] text-ink-muted transition-colors duration-200 hover:text-ink-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Segmented language switch + Crisp Off-White pill button */}
        <div className="hidden shrink-0 items-center gap-4 md:flex">
          <div
            role="group"
            aria-label={copy.nav.languageSelectorLabel}
            className="inline-flex shrink-0 items-center rounded-full border border-hairline bg-graphite/95 p-0.5 font-mono text-[11px]"
          >
            {LANGUAGES.map((code) => {
              const isActive = language === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  aria-pressed={isActive}
                  className={`whitespace-nowrap rounded-full px-2.5 py-1 tracking-[0.06em] transition-colors duration-200 ${
                    isActive
                      ? 'bg-hairline text-ink-primary'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>

          <a
            href="#scanner"
            onClick={handleStartScan}
            className="cta-crisp inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[18px] text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200"
          >
            {copy.nav.startScan}
          </a>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? copy.nav.closeMenu : copy.nav.openMenu}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-graphite text-ink-primary md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-obsidian/95 px-5 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label={copy.nav.mobileLabel}>
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-ink-muted transition-colors hover:bg-graphite hover:text-ink-primary"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-4">
            <div
              role="group"
              aria-label={copy.nav.languageSelectorLabel}
              className="inline-flex items-center rounded-full border border-hairline bg-graphite p-0.5 font-mono text-[11px]"
            >
              {LANGUAGES.map((code) => {
                const isActive = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    aria-pressed={isActive}
                    className={`rounded-full px-2.5 py-1 tracking-wider transition-colors ${
                      isActive
                        ? 'bg-hairline text-ink-primary'
                        : 'text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <a
              href="#scanner"
              onClick={handleStartScan}
              className="cta-crisp inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[18px] text-[13px] font-semibold tracking-[-0.01em] transition-colors"
            >
              {copy.nav.startScan}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
