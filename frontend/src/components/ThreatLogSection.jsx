import { useCallback, useEffect, useState } from 'react';
import {
  History,
  Flag,
  RefreshCw,
  CloudDownload,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  fetchHistory,
  fetchRecentReports,
  syncThreatFeed,
} from '../api/scanner';

const LEVEL_BADGES = {
  Low: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  High: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
};

function formatCompactTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function truncateText(text, maxLen = 62) {
  if (!text) return '—';
  return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text;
}

export default function ThreatLogSection({
  copy,
  refreshToken = 0,
  onDataChanged,
}) {
  const t = copy.log;
  const r = copy.report;
  const levels = copy.result.levels;

  const [activeTab, setActiveTab] = useState('scans');
  const [scans, setScans] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [historyData, reportsData] = await Promise.all([
        fetchHistory(20),
        fetchRecentReports(15),
      ]);
      setScans(historyData?.items || []);
      setReports(reportsData?.items || []);
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshToken]);

  const handleSyncFeeds = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await syncThreatFeed();
      if (res?.domains_synced > 0) {
        setSyncMessage({
          type: 'ok',
          text: t.syncSuccess(res.domains_synced, res.total_blocklist_domains),
        });
      } else {
        setSyncMessage({
          type: 'warn',
          text: t.syncDegraded(res?.total_blocklist_domains ?? 0),
        });
      }
      if (onDataChanged) onDataChanged();
      loadData();
    } catch {
      setSyncMessage({ type: 'error', text: t.syncError });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section
      id="threat-log"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
            {t.eyebrow}
          </p>
          <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.025em] text-ink-primary sm:text-[30px]">
            {t.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncFeeds}
            disabled={syncing}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-hairline bg-graphite px-4 font-mono text-[11.5px] text-ink-muted transition-colors hover:border-hairline-hover hover:text-ink-primary disabled:opacity-60"
          >
            {syncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-champagne" />
            ) : (
              <CloudDownload className="h-3.5 w-3.5 text-champagne" strokeWidth={1.75} />
            )}
            <span>{syncing ? t.syncing : t.syncFeeds}</span>
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-hairline bg-graphite px-4 font-mono text-[11.5px] text-ink-muted transition-colors hover:border-hairline-hover hover:text-ink-primary disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
            />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div
          role="status"
          className={`mb-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[12.5px] ${
            syncMessage.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : syncMessage.type === 'warn'
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
          }`}
        >
          {syncMessage.type === 'ok' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          )}
          <span>{syncMessage.text}</span>
        </div>
      )}

      <div className="scanner-card-surface overflow-hidden rounded-2xl">
        {/* Tabs */}
        <div
          role="tablist"
          className="flex border-b border-hairline bg-[#141417] px-3 sm:px-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scans'}
            onClick={() => setActiveTab('scans')}
            className={`relative inline-flex items-center gap-2 whitespace-nowrap px-3 py-3.5 font-mono text-[12px] transition-colors ${
              activeTab === 'scans'
                ? 'text-ink-primary'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <History
              className={`h-3.5 w-3.5 ${
                activeTab === 'scans' ? 'text-champagne' : 'text-ink-subtle'
              }`}
              strokeWidth={1.75}
            />
            <span>{t.tabScans}</span>
            {activeTab === 'scans' && (
              <span className="absolute inset-x-3 bottom-[-1px] h-[2px] rounded-full bg-champagne" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            className={`relative inline-flex items-center gap-2 whitespace-nowrap px-3 py-3.5 font-mono text-[12px] transition-colors ${
              activeTab === 'reports'
                ? 'text-ink-primary'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <Flag
              className={`h-3.5 w-3.5 ${
                activeTab === 'reports' ? 'text-champagne' : 'text-ink-subtle'
              }`}
              strokeWidth={1.75}
            />
            <span>{t.tabReports}</span>
            {activeTab === 'reports' && (
              <span className="absolute inset-x-3 bottom-[-1px] h-[2px] rounded-full bg-champagne" />
            )}
          </button>
        </div>

        {/* Body */}
        {offline ? (
          <div className="flex items-center gap-2.5 px-6 py-10 text-[13px] text-ink-muted">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" strokeWidth={1.75} />
            <span>{t.offline}</span>
          </div>
        ) : activeTab === 'scans' ? (
          scans.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13.5px] text-ink-muted">
              {t.emptyScans}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-hairline bg-[#101013] font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-subtle">
                    <th className="px-5 py-3 font-medium">{t.cols.type}</th>
                    <th className="px-4 py-3 font-medium">{t.cols.input}</th>
                    <th className="px-4 py-3 font-medium">{t.cols.score}</th>
                    <th className="px-4 py-3 font-medium">{t.cols.engine}</th>
                    <th className="px-5 py-3 text-right font-medium">{t.cols.time}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline/70">
                  {scans.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-graphite-elevated/60"
                    >
                      <td className="px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-champagne">
                        {row.scan_type}
                      </td>
                      <td className="max-w-[320px] px-4 py-3 font-mono text-[12px] text-ink-primary">
                        <span className="block truncate" title={row.input_value}>
                          {truncateText(row.input_value, 64)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                            LEVEL_BADGES[row.risk_level] || LEVEL_BADGES.Medium
                          }`}
                        >
                          <span>{row.risk_score}</span>
                          <span className="opacity-70">·</span>
                          <span>{levels[row.risk_level] || row.risk_level}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">
                        {row.engine_used}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[11px] text-ink-subtle">
                        {formatCompactTime(row.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : reports.length === 0 ? (
          <div className="px-6 py-10 text-center text-[13.5px] text-ink-muted">
            {t.emptyReports}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-hairline bg-[#101013] font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-subtle">
                  <th className="px-5 py-3 font-medium">{t.cols.type}</th>
                  <th className="px-4 py-3 font-medium">{t.cols.input}</th>
                  <th className="px-4 py-3 font-medium">{t.cols.category}</th>
                  <th className="px-4 py-3 font-medium">{t.cols.reports}</th>
                  <th className="px-5 py-3 text-right font-medium">{t.cols.lastSeen}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline/70">
                {reports.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-graphite-elevated/60"
                  >
                    <td className="px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-champagne">
                      {r.types[row.indicator_type] || row.indicator_type}
                    </td>
                    <td className="max-w-[300px] px-4 py-3">
                      <span
                        className="block truncate font-mono text-[12px] text-ink-primary"
                        title={row.indicator_value}
                      >
                        {truncateText(row.indicator_value, 58)}
                      </span>
                      {row.notes && (
                        <span className="mt-0.5 block truncate text-[11.5px] text-ink-subtle">
                          {row.notes}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-ink-muted">
                      {r.categories[row.category] || row.category}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] font-semibold text-amber-300">
                      ×{row.report_count}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[11px] text-ink-subtle">
                      {formatCompactTime(row.last_reported_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
