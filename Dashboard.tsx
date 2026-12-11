import { useMemo } from 'react';
import { Activity, AlertTriangle, CheckCircle2, ChevronRight, Cpu, Radio, Thermometer, Waves } from 'lucide-react';
import type { Alert, Machine } from '@/lib/data';
import { KpiCard, SectionTitle, StatusBadge, Progress } from '@/components/ui';
import { DonutChart, LineChart, Sparkline } from '@/components/charts';

interface Props {
  machines: Machine[];
  alerts: Alert[];
  onSelectMachine: (m: Machine) => void;
  onFilter: (s: 'all' | 'healthy' | 'warning' | 'critical') => void;
}

export default function Dashboard({ machines, alerts, onSelectMachine, onFilter }: Props) {
  const counts = useMemo(() => ({
    healthy: machines.filter((m) => m.status === 'healthy').length,
    warning: machines.filter((m) => m.status === 'warning').length,
    critical: machines.filter((m) => m.status === 'critical').length,
  }), [machines]);

  const tempSeries = useMemo(
    () => machines.slice(0, 20).map((m, i) => ({
      t: `${60 - i * 3}m`,
      value: +(m.temperature + Math.sin(i / 2.4) * 4).toFixed(1),
      value2: +(m.temperature * 0.82 + Math.cos(i / 3) * 3).toFixed(1),
    })),
    [machines],
  );

  const vibSeries = useMemo(
    () => machines.slice(0, 20).map((_, i) => ({
      t: `${60 - i * 3}m`,
      value: +(3.1 + Math.sin(i / 2.2) * 1.4 + (i % 3) * 0.2).toFixed(2),
      value2: +(1.6 + Math.cos(i / 2.8) * 0.5).toFixed(2),
    })),
    [machines],
  );

  const recent = alerts.slice(0, 5);
  const crit = machines.filter((m) => m.status === 'critical').slice(0, 3);
  const healthTrend = useMemo(() => machines.slice(0, 12).map((m) => m.health), [machines]);
  const avgHealth = Math.round(machines.reduce((s, m) => s + m.health, 0) / machines.length);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={<Radio className="h-5 w-5" />} label="Total Machines" value={machines.length} sub="4 plant zones connected" tone="accent" onClick={() => onFilter('all')} />
        <KpiCard icon={<CheckCircle2 className="h-5 w-5" />} label="Healthy" value={counts.healthy} sub="operating in normal range" tone="ok" onClick={() => onFilter('healthy')} />
        <KpiCard icon={<AlertTriangle className="h-5 w-5" />} label="Warning" value={counts.warning} sub="parameters trending high" tone="warn" onClick={() => onFilter('warning')} />
        <KpiCard icon={<Activity className="h-5 w-5" />} label="Critical" value={counts.critical} sub="immediate attention needed" tone="bad" onClick={() => onFilter('critical')} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="panel p-5 animate-fade-up">
          <SectionTitle title="Machine Health Overview" sub="Fleet status distribution" />
          <div className="flex items-center justify-center gap-8">
            <DonutChart
              size={168}
              thickness={18}
              segments={[
                { label: 'Healthy', value: counts.healthy, color: '#10b981' },
                { label: 'Warning', value: counts.warning, color: '#f59e0b' },
                { label: 'Critical', value: counts.critical, color: '#ef4444' },
              ]}
              center={
                <>
                  <span className="font-display text-3xl font-bold text-slate-50">{avgHealth}%</span>
                  <span className="text-[11px] text-slate-500">avg health</span>
                </>
              }
            />
            <div className="space-y-3">
              {[
                { label: 'Healthy', count: counts.healthy, cls: 'bg-emerald-500', pct: Math.round((counts.healthy / machines.length) * 100) },
                { label: 'Warning', count: counts.warning, cls: 'bg-amber-500', pct: Math.round((counts.warning / machines.length) * 100) },
                { label: 'Critical', count: counts.critical, cls: 'bg-red-500', pct: Math.round((counts.critical / machines.length) * 100) },
              ].map((s) => (
                <div key={s.label} className="w-36">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-slate-300"><span className={`h-2 w-2 rounded-full ${s.cls}`} />{s.label}</span>
                    <span className="font-mono text-slate-500">{s.count} · {s.pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/50">
                    <div className={`h-full rounded-full ${s.cls} transition-all duration-700`} style={{ width: `${s.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel p-5 xl:col-span-2 animate-fade-up">
          <SectionTitle
            title="Temperature Trend"
            sub="Last hour, fleet average vs. worst performer"
            right={
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-accent-400" /> Fleet avg</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-red-400" /> Peak unit</span>
              </div>
            }
          />
          <LineChart data={tempSeries} color="#38bdf8" color2="#f87171" suffix="°C" suffix2="°C" band={{ from: 85, to: 110 }} height={200} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-2 animate-fade-up">
          <SectionTitle
            title="Vibration Graph"
            sub="RMS velocity, mm/s — ISO 10816 zones"
            right={
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-violet-400" /> Zone A/B</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-amber-400" /> Warning zone</span>
              </div>
            }
          />
          <LineChart data={vibSeries} color="#a78bfa" color2="#fbbf24" suffix=" mm/s" suffix2=" mm/s" height={200} />
        </div>

        <div className="panel flex flex-col p-5 animate-fade-up">
          <SectionTitle title="Recent Machine Alerts" sub="Live from the plant floor" />
          <div className="-mx-2 flex-1 space-y-1 overflow-y-auto px-2" style={{ maxHeight: 260 }}>
            {recent.map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-ink-700/40">
                <div className={`mt-0.5 rounded-lg p-1.5 ${
                  a.severity === 'critical' ? 'bg-red-500/10 text-red-400' : a.severity === 'warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                }`}>
                  <AlertTriangle className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-200">{a.message}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{a.machineName} · {a.time}</p>
                </div>
                {!a.acknowledged && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent-400 animate-pulse-dot" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-2 animate-fade-up">
          <SectionTitle title="Machine Status Table" sub="Click a row to open live monitoring" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Machine</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Health</th>
                  <th className="pb-3 pr-4 font-medium">Temp</th>
                  <th className="pb-3 pr-4 font-medium">Vibration</th>
                  <th className="pb-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {machines.slice(0, 8).map((m) => (
                  <tr key={m.id} onClick={() => onSelectMachine(m)} className="cursor-pointer border-b border-slate-800/50 transition-colors hover:bg-ink-700/30">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-100">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.id} · {m.location}</p>
                    </td>
                    <td className="py-3 pr-4"><StatusBadge status={m.status} size="sm" /></td>
                    <td className="py-3 pr-4 w-32">
                      <Progress value={m.health} tone={m.status === 'critical' ? 'bad' : m.status === 'warning' ? 'warn' : 'ok'} />
                      <span className="mt-1 block font-mono text-xs text-slate-500">{Math.round(m.health)}%</span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-300">{m.temperature}°C</td>
                    <td className="py-3 pr-4 font-mono text-slate-300">{m.vibration} mm/s</td>
                    <td className="py-3 text-right"><ChevronRight className="ml-auto h-4 w-4 text-slate-600" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel p-5 animate-fade-up">
            <SectionTitle title="Fleet Health Trend" sub="Health index, sampled units" />
            <Sparkline data={healthTrend} height={48} />
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Sampled 12 units</span>
              <span className="font-mono">avg {avgHealth}%</span>
            </div>
          </div>
          <div className="panel p-5 animate-fade-up">
            <SectionTitle title="Needs Attention" sub="Critical machines right now" />
            <div className="space-y-3">
              {crit.map((m) => (
                <button key={m.id} onClick={() => onSelectMachine(m)} className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-left transition-all hover:border-red-500/40 hover:bg-red-500/10">
                  <div className="rounded-lg bg-red-500/10 p-2 text-red-400"><Thermometer className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-100">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.temperature}°C · {m.vibration} mm/s</p>
                  </div>
                  <Cpu className="h-4 w-4 text-slate-600" />
                </button>
              ))}
              {crit.length === 0 && <p className="text-sm text-slate-500">No critical machines. All clear.</p>}
            </div>
          </div>
          <div className="panel flex items-center gap-3 p-4 animate-fade-up">
            <Waves className="h-5 w-5 shrink-0 text-accent-400" />
            <p className="text-xs leading-relaxed text-slate-400">
              Simulated ESP32 telemetry refreshes every 4 seconds across all sensor channels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
