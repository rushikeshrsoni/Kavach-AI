import { useEffect, useState } from 'react';
import {
  Activity,
  ShieldAlert,
  Flag,
  Globe,
  ArrowDown,
  CloudDownload,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { fetchStats, syncThreatFeed } from '../api/scanner';

export default function LiveStatsStrip({
  copy,
  refreshToken = 0,
  onDataChanged,
}) {
  const [stats, setStats] = useState(null);
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState(null);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => {
        if (!active) return;
        setStats(data);
        setOffline(false);
      })
      .catch(() => {
        if (!active) return;
        setOffline(true);
      });
    return () => {
      active = false;
    };
  }, [refreshToken]);

  const s = copy.stats;

  const handleSync = async () => {
    setSyncing(true);
    setSyncNotice(null);
    try {
      const res = await syncThreatFeed();
      const added = Number(res?.newly_added ?? res?.domains_synced ?? 0);
      const total = Number(res?.total_blocklist_domains ?? 0);
      if (res?.status === 'ok' && added > 0) {
        setSyncNotice({ type: 'ok', text: s.syncFeedbackOk(added, total) });
      } else if (res?.status === 'ok') {
        setSyncNotice({ type: 'ok', text: s.syncFeedbackUpToDate(total) });
      } else {
        setSyncNotice({ type: 'warn', text: s.syncFeedbackOffline(total) });
      }
      if (onDataChanged) onDataChanged();
    } catch {
      const total = Number(stats?.blocklist_domains ?? 0);
      setSyncNotice({ type: 'warn', text: s.syncFeedbackOffline(total) });
    } finally {
      setSyncing(false);
    }
  };

  const items = [
    {
      label: s.totalScans,
      value: stats ? stats.total_scans.toLocaleString() : '—',
      Icon: Activity,
      tone: 'text-ink-primary',
    },
    {
      label: s.highRiskCaught,
      value: stats ? stats.high_risk_caught.toLocaleString() : '—',
      Icon: ShieldAlert,
      tone: 'text-rose-300',
    },
    {
      label: s.communityReports,
      value: stats ? stats.community_reports.toLocaleString() : '—',
      Icon: Flag,
      tone: 'text-amber-300',
    },
    {
      label: s.blocklistDomains,
      value: stats ? stats.blocklist_domains.toLocaleString() : '—',
      Icon: Globe,
      tone: 'text-champagne',
    },
  ];

  return (
    <div className="mx-auto mt-8 w-full max-w-[760px] space-y-2.5">
      <div className="flex flex-col gap-3.5 rounded-2xl border border-hairline bg-graphite/80 px-4 py-3.5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4 sm:gap-x-4">
          {items.map(({ label, value, Icon, tone }) => (
            <div key={label} className="min-w-0 text-left">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                <Icon
                  className="h-3 w-3 shrink-0 text-champagne/80"
                  strokeWidth={1.75}
                />
                <span className="truncate">{label}</span>
              </div>
              <p
                className={`mt-1 font-mono text-[18px] font-semibold leading-none ${tone}`}
              >
                {offline && !stats ? '—' : value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-champagne/35 bg-obsidian/90 px-3 font-mono text-[11px] font-medium text-champagne transition-colors hover:border-champagne/60 hover:bg-graphite-elevated disabled:opacity-60"
          >
            {syncing ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CloudDownload className="h-3 w-3" strokeWidth={1.85} />
            )}
            <span>{syncing ? s.syncingBtn : s.syncLiveBtn}</span>
          </button>

          <a
            href="#threat-log"
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-hairline bg-obsidian/80 px-3 font-mono text-[11px] text-ink-muted transition-colors hover:border-hairline-hover hover:text-ink-primary"
          >
            <span>{offline && !stats ? s.offline : s.viewLog}</span>
            <ArrowDown className="h-3 w-3" strokeWidth={1.75} />
          </a>
        </div>
      </div>

      {syncNotice && (
        <div
          role="status"
          className={`flex items-center justify-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] ${
            syncNotice.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
          }`}
        >
          {syncNotice.type === 'ok' ? (
            <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={1.9} />
          ) : (
            <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={1.9} />
          )}
          <span>{syncNotice.text}</span>
        </div>
      )}
    </div>
  );
}
