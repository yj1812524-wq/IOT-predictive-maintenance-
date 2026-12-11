import type { ReactNode } from 'react';
import type { Status } from '@/lib/data';

export function StatusBadge({ status, size = 'md' }: { status: Status; size?: 'sm' | 'md' }) {
  const map = {
    healthy: { label: 'Healthy', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', dot: 'bg-emerald-400' },
    warning: { label: 'Warning', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/30', dot: 'bg-amber-400' },
    critical: { label: 'Critical', cls: 'bg-red-500/10 text-red-400 border-red-500/30', dot: 'bg-red-400' },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${map.cls} ${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${map.dot} animate-pulse-dot`} />
      {map.label}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: number }) {
  const status: Status = risk >= 70 ? 'critical' : risk >= 40 ? 'warning' : 'healthy';
  return <StatusBadge status={status} size="sm" />;
}

export function KpiCard({
  icon, label, value, sub, tone, onClick, active,
}: {
  icon: ReactNode; label: string; value: string | number; sub: string;
  tone: 'accent' | 'ok' | 'warn' | 'bad'; onClick?: () => void; active?: boolean;
}) {
  const tones = {
    accent: { text: 'text-accent-400', ring: 'border-accent-500/40 shadow-glow', glow: 'from-accent-500/15' },
    ok: { text: 'text-emerald-400', ring: 'border-emerald-500/40', glow: 'from-emerald-500/15' },
    warn: { text: 'text-amber-400', ring: 'border-amber-500/40', glow: 'from-amber-500/15' },
    bad: { text: 'text-red-400', ring: 'border-red-500/40', glow: 'from-red-500/15' },
  }[tone];
  return (
    <button
      onClick={onClick}
      className={`panel panel-hover relative w-full overflow-hidden p-5 text-left ${active ? tones.ring : ''}`}
    >
      <div className={`pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-gradient-to-b ${tones.glow} to-transparent blur-xl`} />
      <div className="flex items-center justify-between">
        <div className={`rounded-xl border border-slate-700/60 bg-ink-900/70 p-2 ${tones.text}`}>{icon}</div>
        {active && <span className={`h-2 w-2 rounded-full ${tones.text} bg-current animate-pulse-dot`} />}
      </div>
      <p className="mt-4 font-display text-3xl font-semibold text-slate-100 tabular-nums">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-300">{label}</p>
      <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
    </button>
  );
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-100">{title}</h2>
        {sub && <p className="text-sm text-slate-500">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Progress({ value, tone }: { value: number; tone: 'ok' | 'warn' | 'bad' | 'accent' }) {
  const colors = {
    ok: 'bg-emerald-500', warn: 'bg-amber-500', bad: 'bg-red-500', accent: 'bg-accent-400',
  }[tone];
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/50">
      <div className={`h-full rounded-full ${colors} transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
