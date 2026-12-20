import { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  ArrowRight,
  Cpu,
  Flag,
  Loader2,
  X,
} from 'lucide-react';
import { submitThreatReport } from '../api/scanner';

const LEVEL_STYLES = {
  Low: {
    badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    bar: 'bg-emerald-400',
    scoreText: 'text-emerald-300',
    Icon: ShieldCheck,
  },
  Medium: {
    badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    bar: 'bg-amber-400',
    scoreText: 'text-amber-300',
    Icon: AlertTriangle,
  },
  High: {
    badge: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    bar: 'bg-rose-400',
    scoreText: 'text-rose-300',
    Icon: ShieldAlert,
  },
};

function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function inferReportDefaults(result, scanType, scannedInput) {
  const details = result?.details || {};
  if (scanType === 'url') {
    return {
      indicatorType: details.host ? 'domain' : 'url',
      indicatorValue: details.host || scannedInput || '',
      category: 'phishing',
    };
  }
  if (scanType === 'qr') {
    return {
      indicatorType: 'upi',
      indicatorValue: details.pa || scannedInput || '',
      category: 'fake_qr',
    };
  }
  const cats = details.matched_categories || [];
  const suggestedCategory = cats.includes('digital_arrest')
    ? 'digital_arrest'
    : cats.includes('kyc_lure')
      ? 'kyc_scam'
      : 'phishing';
  const embeddedUrl = details.embedded_urls?.[0]?.url || '';
  return {
    indicatorType: embeddedUrl ? 'url' : 'phone',
    indicatorValue: embeddedUrl,
    category: suggestedCategory,
  };
}

export default function ResultCard({
  result,
  scanType,
  scannedInput = '',
  copy,
  onReportSubmitted,
}) {
  const [copiedHelpline, setCopiedHelpline] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const defaults = inferReportDefaults(result, scanType, scannedInput);
  const [reportType, setReportType] = useState(defaults.indicatorType);
  const [reportValue, setReportValue] = useState(defaults.indicatorValue);
  const [reportCategory, setReportCategory] = useState(defaults.category);
  const [reportNotes, setReportNotes] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportStatus, setReportStatus] = useState(null);

  if (!result) return null;

  const t = copy.result;
  const r = copy.report;
  const style = LEVEL_STYLES[result.risk_level] || LEVEL_STYLES.Medium;
  const BadgeIcon = style.Icon;
  const levelLabel = t.levels[result.risk_level] || result.risk_level;
  const details = result.details || {};
  const isUpi = scanType === 'qr';
  const isUrl = scanType === 'url';
  const canReport = result.risk_level === 'Medium' || result.risk_level === 'High';

  const handleOpenReport = () => {
    const next = inferReportDefaults(result, scanType, scannedInput);
    setReportType(next.indicatorType);
    setReportValue(next.indicatorValue);
    setReportCategory(next.category);
    setReportNotes('');
    setReportStatus(null);
    setReportOpen(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    const trimmed = reportValue.trim();
    if (!trimmed) {
      setReportStatus({ type: 'error', text: r.emptyValue });
      return;
    }
    setReportSubmitting(true);
    setReportStatus(null);
    try {
      const res = await submitThreatReport({
        indicator_type: reportType,
        indicator_value: trimmed,
        category: reportCategory,
        notes: reportNotes.trim(),
      });
      const count = res?.report?.report_count ?? 1;
      setReportStatus({ type: 'ok', text: r.success(count) });
      if (onReportSubmitted) onReportSubmitted();
    } catch (err) {
      setReportStatus({ type: 'error', text: err?.message || r.error });
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleCopy1930 = async () => {
    try {
      await navigator.clipboard.writeText('1930');
      setCopiedHelpline(true);
      window.setTimeout(() => setCopiedHelpline(false), 1800);
    } catch {
      setCopiedHelpline(false);
    }
  };

  const upiFields = isUpi
    ? [
        { label: t.fields.pa, value: details.pa || '—' },
        { label: t.fields.pn, value: details.pn || '—' },
        {
          label: t.fields.am,
          value: details.am
            ? `${details.cu || 'INR'} ${details.am}`
            : t.fields.manualEntry,
        },
        { label: t.fields.mc, value: details.mc || t.fields.notProvided },
        { label: t.fields.tn, value: details.tn || '—' },
        {
          label: t.fields.pinAction,
          value: details.pin_action || t.fields.debitDefault,
          highlight: true,
        },
      ]
    : [];

  return (
    <div
      role="region"
      aria-label={t.regionLabel}
      className="mt-5 rounded-xl border border-hairline bg-[#0F0F12] p-4 text-left sm:p-5"
    >
      {/* Header: Risk badge + Numeric score + Engine metadata */}
      <div className="flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium ${style.badge}`}
          >
            <BadgeIcon className="h-3.5 w-3.5" strokeWidth={1.9} />
            {levelLabel}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-graphite px-2.5 py-1 font-mono text-[11px] text-ink-muted">
            <Cpu className="h-3 w-3 text-champagne" strokeWidth={1.75} />
            {result.engine_used}
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 sm:text-right">
          <span
            className={`font-mono text-[26px] font-semibold leading-none tracking-tight ${style.scoreText}`}
          >
            {result.risk_score}
          </span>
          <span className="font-mono text-[12px] text-ink-subtle">/100</span>
        </div>
      </div>

      {/* Hairline Score Meter */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-hairline/70">
        <div
          className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
          style={{ width: `${Math.max(4, Math.min(100, result.risk_score))}%` }}
        />
      </div>

      {/* Summary */}
      <p className="mt-4 text-[13.5px] leading-relaxed text-ink-primary">
        {result.summary}
      </p>

      {/* Extracted URL Details */}
      {isUrl && details.host && (
        <div className="mt-4 grid gap-2 rounded-lg border border-hairline bg-graphite/60 p-3 font-mono text-[11.5px] sm:grid-cols-3">
          <div className="min-w-0">
            <span className="block text-[10px] uppercase tracking-wider text-ink-subtle">
              {t.fields.scheme}
            </span>
            <span className="text-ink-primary">{details.scheme || '—'}</span>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <span className="block text-[10px] uppercase tracking-wider text-ink-subtle">
              {t.fields.parsedHost}
            </span>
            <span className="break-all text-ink-primary">{details.host}</span>
          </div>
        </div>
      )}

      {/* Extracted UPI Intent Details */}
      {isUpi && (details.pa || details.is_upi_uri) && (
        <div className="mt-4 grid gap-2.5 rounded-lg border border-hairline bg-graphite/60 p-3 font-mono text-[11.5px] sm:grid-cols-2">
          {upiFields.map((field) => (
            <div key={field.label} className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-ink-subtle">
                {field.label}
              </span>
              <span
                className={`break-all ${
                  field.highlight ? 'font-medium text-amber-300' : 'text-ink-primary'
                }`}
              >
                {field.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Triggered Red Flags */}
      {result.flags && result.flags.length > 0 && (
        <div className="mt-4">
          <h4 className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-subtle">
            {t.redFlags} ({result.flags.length})
          </h4>
          <ul className="space-y-1.5">
            {result.flags.map((flag) => (
              <li
                key={flag}
                className="flex items-start gap-2 rounded-lg border border-hairline/70 bg-graphite/40 px-3 py-2 text-[12.5px] leading-snug text-ink-primary"
              >
                <XCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400"
                  strokeWidth={1.85}
                />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Checks Passed */}
      {result.checks_passed && result.checks_passed.length > 0 && (
        <div className="mt-4">
          <h4 className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-subtle">
            {t.checksPassed}
          </h4>
          <ul className="space-y-1.5">
            {result.checks_passed.map((check) => (
              <li
                key={check}
                className="flex items-start gap-2 px-1 text-[12.5px] leading-snug text-ink-muted"
              >
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                  strokeWidth={1.85}
                />
                <span>{check}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Actions */}
      {result.recommended_actions && result.recommended_actions.length > 0 && (
        <div className="mt-4 border-t border-hairline pt-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-subtle">
              {t.recommendedActions}
            </h4>

            <div className="flex flex-wrap items-center gap-2">
              {canReport && !reportOpen && (
                <button
                  type="button"
                  onClick={handleOpenReport}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 font-mono text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
                >
                  <Flag className="h-3 w-3" strokeWidth={1.85} />
                  <span>{r.button}</span>
                </button>
              )}

              {result.risk_level === 'High' && (
                <button
                  type="button"
                  onClick={handleCopy1930}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-3 font-mono text-[11px] font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
                >
                  {copiedHelpline ? (
                    <>
                      <Check className="h-3 w-3" strokeWidth={2} />
                      <span>{t.copiedHelpline}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" strokeWidth={1.8} />
                      <span>{t.copyHelpline}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <ul className="space-y-1.5">
            {result.recommended_actions.map((action) => (
              <li
                key={action}
                className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-muted"
              >
                <ArrowRight
                  className="mt-1 h-3 w-3 shrink-0 text-champagne"
                  strokeWidth={2}
                />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Inline Report this Scam Form */}
      {canReport && reportOpen && (
        <form
          onSubmit={handleSubmitReport}
          className="mt-4 rounded-xl border border-hairline bg-graphite/70 p-4"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h5 className="text-[13px] font-semibold text-ink-primary">
                {r.title}
              </h5>
              <p className="mt-0.5 text-[11.5px] text-ink-muted">{r.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              aria-label={r.cancel}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline bg-obsidian text-ink-muted hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                {r.typeLabel}
              </span>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full rounded-lg border border-hairline bg-obsidian px-3 py-2 font-mono text-[12px] text-ink-primary focus:border-hairline-hover focus:outline-none"
              >
                {Object.entries(r.types).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                {r.categoryLabel}
              </span>
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                className="w-full rounded-lg border border-hairline bg-obsidian px-3 py-2 font-mono text-[12px] text-ink-primary focus:border-hairline-hover focus:outline-none"
              >
                {Object.entries(r.categories).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-3 block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
              {r.valueLabel}
            </span>
            <input
              type="text"
              value={reportValue}
              onChange={(e) => setReportValue(e.target.value)}
              spellCheck={false}
              className="w-full rounded-lg border border-hairline bg-obsidian px-3 py-2 font-mono text-[12px] text-ink-primary focus:border-hairline-hover focus:outline-none"
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
              {r.notesLabel}
            </span>
            <input
              type="text"
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
              placeholder={r.notesPlaceholder}
              className="w-full rounded-lg border border-hairline bg-obsidian px-3 py-2 text-[12.5px] text-ink-primary placeholder:text-ink-subtle focus:border-hairline-hover focus:outline-none"
            />
          </label>

          {reportStatus && (
            <div
              role="status"
              className={`mt-3 rounded-lg border px-3 py-2 text-[12px] ${
                reportStatus.type === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              }`}
            >
              {reportStatus.text}
            </div>
          )}

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="inline-flex h-8 items-center justify-center rounded-full border border-hairline bg-obsidian px-3.5 text-[12px] text-ink-muted hover:text-ink-primary"
            >
              {r.cancel}
            </button>
            <button
              type="submit"
              disabled={reportSubmitting}
              className="cta-crisp inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-semibold disabled:opacity-70"
            >
              {reportSubmitting && (
                <Loader2 className="h-3 w-3 animate-spin text-[#0B0B0D]" />
              )}
              <span>{reportSubmitting ? r.submitting : r.submit}</span>
            </button>
          </div>
        </form>
      )}

      {result.analyzed_at && (
        <p className="mt-3.5 text-right font-mono text-[10px] tracking-wider text-ink-subtle">
          {t.analyzed} · {formatTime(result.analyzed_at)}
        </p>
      )}
    </div>
  );
}
