import { useMemo, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import type { Machine, MaintenanceRecord } from '@/lib/data';
import { SectionTitle, Progress } from '@/components/ui';
import { BarChart, DonutChart, LineChart } from '@/components/charts';

const RANGES = ['Last 7 days', 'Last 30 days', 'Last quarter', 'Last year'] as const;

export default function Reports({ machines, maintenance }: { machines: Machine[]; maintenance: MaintenanceRecord[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>('Last 30 days');
  const [exported, setExported] = useState<string | null>(null);

  const uptimeSeries = useMemo(
    () => Array.from({ length: 14 }, (_, i) => ({
      t: `D${i + 1}`,
      value: +(97.2 + Math.sin(i / 2.3) * 1.8 + Math.random() * 0.6).toFixed(2),
      value2: +(93.4 + Math.cos(i / 2.8) * 2.2).toFixed(2),
    })),
    [],
  );

  const downtimeByMachine = useMemo(() => {
    const worst = [...machines].sort((a, b) => a.health - b.health).slice(0, 8);
    return worst.map((m) => ({ label: m.name.split(' ').slice(-1)[0], value: Math.round((100 - m.health) * 1.8) }));
  }, [machines]);

  const costByType = useMemo(() => {
    const types = ['Preventive', 'Corrective', 'Predictive', 'Inspection'] as const;
    return types.map((t) => ({
      label: t.slice(0, 6),
      value: maintenance.filter((r) => r.type === t).reduce((s, r) => s + r.cost, 0),
    }));
  }, [maintenance]);

  const mttr = 3.2;
  const mtbf = 412;

  const exportReport = (fmt: string) => {
    setExported(fmt);
    setTimeout(() => setExported(null), 2200);
  };

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                range === r ? 'bg-accent-500/15 text-accent-300 ring-1 ring-accent-500/40' : 'text-slate-400 hover:bg-ink-700/60 hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportReport('PDF')} className="btn-ghost px-3 py-2 text-xs"><Download className="h-3.5 w-3.5" /> {exported === 'PDF' ? 'Exported!' : 'PDF'}</button>
          <button onClick={() => exportReport('CSV')} className="btn-ghost px-3 py-2 text-xs"><Download className="h-3.5 w-3.5" /> {exported === 'CSV' ? 'Exported!' : 'CSV'}</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: 'Fleet uptime', value: '97.8%', delta: '+0.6% vs prev.' },
          { label: 'MTBF', value: `${mtbf} h`, delta: '+18h vs prev.' },
          { label: 'MTTR', value: `${mttr} h`, delta: '-0.4h vs prev.' },
          { label: 'Maintenance spend', value: `$${maintenance.reduce((s, r) => s + r.cost, 0).toLocaleString()}`, delta: range },
        ].map((k) => (
          <div key={k.label} className="panel p-4">
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-50">{k.value}</p>
            <p className="mt-1 text-xs text-emerald-400">{k.delta}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-2">
          <SectionTitle
            title="Availability Trend"
            sub={`${range} — scheduled vs. unscheduled downtime impact`}
            right={
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-emerald-400" /> Total uptime %</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-accent-400" /> Unplanned-adjusted</span>
              </div>
            }
          />
          <LineChart data={uptimeSeries} color="#34d399" color2="#38bdf8" suffix="%" suffix2="%" height={210} />
        </div>

        <div className="panel p-5">
          <SectionTitle title="Cost Breakdown" sub="Maintenance spend by work type" />
          <div className="flex items-center justify-center">
            <DonutChart
              size={170}
              thickness={18}
              segments={[
                { label: 'Preventive', value: costByType[0].value, color: '#10b981' },
                { label: 'Corrective', value: costByType[1].value, color: '#ef4444' },
                { label: 'Predictive', value: costByType[2].value, color: '#0ea5e9' },
                { label: 'Inspection', value: costByType[3].value, color: '#94a3b8' },
              ]}
              center={
                <>
                  <span className="font-display text-2xl font-bold text-slate-50">${maintenance.reduce((s, r) => s + r.cost, 0).toLocaleString()}</span>
                  <span className="text-[11px] text-slate-500">total spend</span>
                </>
              }
            />
          </div>
          <div className="mt-4 space-y-2">
            {[
              { label: 'Preventive', color: 'bg-emerald-500', value: costByType[0].value },
              { label: 'Corrective', color: 'bg-red-500', value: costByType[1].value },
              { label: 'Predictive', color: 'bg-accent-500', value: costByType[2].value },
              { label: 'Inspection', color: 'bg-slate-400', value: costByType[3].value },
            ].map((l) => (
              <div key={l.label} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-300"><span className={`h-2 w-2 rounded-full ${l.color}`} />{l.label}</span>
                <span className="font-mono text-slate-500">${l.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="panel p-5">
          <SectionTitle title="Downtime by Machine" sub="Estimated lost hours, worst units" />
          <BarChart data={downtimeByMachine} color="#f59e0b" suffix=" h" height={190} />
        </div>
        <div className="panel p-5">
          <SectionTitle title="Predictive Maintenance Savings" sub="Estimated avoidance vs. run-to-failure" />
          <div className="space-y-4">
            {[
              { label: 'Downtime avoided', value: 86, note: '41 hours saved this period' },
              { label: 'Repair cost avoided', value: 72, note: '$12,400 in emergency repairs prevented' },
              { label: 'Sensor coverage', value: 94, note: '23 of 24 machines fully instrumented' },
              { label: 'Alert precision', value: 91, note: 'Model false-positive rate 9%' },
            ].map((s) => (
              <div key={s.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-300">{s.label}</span>
                  <span className="font-mono text-slate-500">{s.value}%</span>
                </div>
                <Progress value={s.value} tone={s.value >= 80 ? 'ok' : s.value >= 60 ? 'accent' : 'warn'} />
                <p className="mt-1 text-[11px] text-slate-500">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel flex items-center gap-3 p-4">
        <FileText className="h-5 w-5 shrink-0 text-accent-400" />
        <p className="text-xs leading-relaxed text-slate-400">
          Report range set to <span className="font-medium text-slate-200">{range}</span>. All figures are simulated for prototype demonstration and will be computed from live data once the backend is connected.
        </p>
      </div>
    </div>
  );
}
