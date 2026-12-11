import { useState } from 'react';
import { BellOff, CheckCheck, Filter, Info } from 'lucide-react';
import type { Alert, Status } from '@/lib/data';
import { SectionTitle, StatusBadge } from '@/components/ui';

export default function Alerts({
  alerts, onAcknowledge, onAcknowledgeAll,
}: {
  alerts: Alert[];
  onAcknowledge: (id: string) => void;
  onAcknowledgeAll: () => void;
}) {
  const [filter, setFilter] = useState<'all' | Status>('all');
  const filtered = alerts.filter((a) => filter === 'all' || a.severity === filter);
  const unack = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Filter className="h-4 w-4" />
          {(['all', 'critical', 'warning', 'healthy'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all ${
                filter === f ? 'bg-accent-500/15 text-accent-300 ring-1 ring-accent-500/40' : 'text-slate-400 hover:bg-ink-700/60 hover:text-slate-200'
              }`}
            >
              {f}
              <span className="ml-1.5 font-mono text-[10px] text-slate-500">
                {f === 'all' ? alerts.length : alerts.filter((a) => a.severity === f).length}
              </span>
            </button>
          ))}
        </div>
        <button onClick={onAcknowledgeAll} className="btn-ghost" disabled={unack === 0}>
          <CheckCheck className="h-4 w-4" /> Acknowledge all ({unack})
        </button>
      </div>

      <SectionTitle title="Alerts & Notifications" sub={`${unack} unacknowledged of ${alerts.length} total`} />

      <div className="space-y-3">
        {filtered.map((a) => (
          <div
            key={a.id}
            className={`panel panel-hover flex flex-wrap items-center gap-4 p-4 ${
              !a.acknowledged && a.severity === 'critical' ? 'border-red-500/25' : ''
            }`}
          >
            <div className={`rounded-xl p-2.5 ${
              a.severity === 'critical' ? 'bg-red-500/10 text-red-400' : a.severity === 'warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
            }`}>
              <BellOff className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-slate-500">{a.id}</span>
                <StatusBadge status={a.severity} size="sm" />
                {!a.acknowledged && <span className="rounded-full bg-accent-500/10 px-2 py-0.5 text-[10px] font-medium text-accent-300">NEW</span>}
              </div>
              <p className="mt-1.5 text-sm text-slate-200">{a.message}</p>
              <p className="mt-0.5 text-xs text-slate-500">{a.machineName} ({a.machineId}) · {a.time}</p>
            </div>
            {a.acknowledged ? (
              <span className="flex items-center gap-1.5 text-xs text-slate-500"><CheckCheck className="h-4 w-4 text-emerald-400" /> Acknowledged</span>
            ) : (
              <button onClick={() => onAcknowledge(a.id)} className="btn-ghost px-3 py-2 text-xs">Acknowledge</button>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="panel flex flex-col items-center gap-2 py-16 text-center">
            <Info className="h-8 w-8 text-slate-600" />
            <p className="text-sm text-slate-400">No alerts in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
