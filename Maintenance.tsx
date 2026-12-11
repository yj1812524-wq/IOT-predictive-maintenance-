import { useMemo, useState } from 'react';
import { Calendar, Clock, Plus, Search, Wrench } from 'lucide-react';
import type { MaintenanceRecord } from '@/lib/data';
import { SectionTitle } from '@/components/ui';
import { BarChart } from '@/components/charts';

const TYPE_TONE: Record<MaintenanceRecord['type'], string> = {
  Preventive: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  Corrective: 'bg-red-500/10 text-red-400 border-red-500/30',
  Predictive: 'bg-accent-500/10 text-accent-300 border-accent-500/30',
  Inspection: 'bg-slate-500/10 text-slate-300 border-slate-500/30',
};

const STATUS_TONE: Record<MaintenanceRecord['status'], string> = {
  Completed: 'text-emerald-400',
  Scheduled: 'text-amber-400',
  'In Progress': 'text-accent-300',
};

export default function Maintenance({
  records, onAddRecord,
}: {
  records: MaintenanceRecord[];
  onAddRecord: () => void;
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | MaintenanceRecord['type']>('all');
  const [selected, setSelected] = useState<MaintenanceRecord | null>(null);

  const filtered = useMemo(
    () => records.filter((r) =>
      (typeFilter === 'all' || r.type === typeFilter) &&
      (r.machineName.toLowerCase().includes(query.toLowerCase()) || r.id.toLowerCase().includes(query.toLowerCase()) || r.technician.toLowerCase().includes(query.toLowerCase())),
    ),
    [records, query, typeFilter],
  );

  const byType = useMemo(() => {
    const types: MaintenanceRecord['type'][] = ['Preventive', 'Corrective', 'Predictive', 'Inspection'];
    return types.map((t) => ({ label: t.slice(0, 6), value: records.filter((r) => r.type === t).length }));
  }, [records]);

  const totalCost = records.reduce((s, r) => s + r.cost, 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: 'Work orders', value: records.length, icon: Wrench },
          { label: 'Total cost', value: `$${totalCost.toLocaleString()}`, icon: Calendar },
          { label: 'Avg duration', value: '2h 48m', icon: Clock },
          { label: 'On-time rate', value: '94%', icon: Calendar },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="panel p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <Icon className="h-4 w-4 text-accent-400" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-slate-50">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search work orders, machines, technicians…" className="input-dark pl-10" />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)} className="input-dark w-auto cursor-pointer py-2 text-xs">
              <option value="all">All types</option>
              <option value="Preventive">Preventive</option>
              <option value="Corrective">Corrective</option>
              <option value="Predictive">Predictive</option>
              <option value="Inspection">Inspection</option>
            </select>
            <button onClick={onAddRecord} className="btn-primary"><Plus className="h-4 w-4" /> New work order</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Order</th>
                  <th className="pb-3 pr-4 font-medium">Machine</th>
                  <th className="pb-3 pr-4 font-medium">Type</th>
                  <th className="pb-3 pr-4 font-medium">Technician</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} onClick={() => setSelected(r)} className={`cursor-pointer border-b border-slate-800/50 transition-colors hover:bg-ink-700/30 ${selected?.id === r.id ? 'bg-accent-500/5' : ''}`}>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-400">{r.id}</td>
                    <td className="py-3 pr-4 text-slate-200">{r.machineName}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${TYPE_TONE[r.type]}`}>{r.type}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-400">{r.technician}</td>
                    <td className={`py-3 pr-4 text-xs font-medium ${STATUS_TONE[r.status]}`}>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No work orders found.</p>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel p-5">
            <SectionTitle title={selected ? `Work Order ${selected.id}` : 'Select a work order'} sub={selected ? `${selected.machineName} · ${selected.date}` : 'Click a row for full details'} />
            {selected ? (
              <div className="animate-fade-up space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3">
                    <p className="text-xs text-slate-500">Duration</p>
                    <p className="mt-1 font-medium text-slate-100">{selected.duration}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3">
                    <p className="text-xs text-slate-500">Cost</p>
                    <p className="mt-1 font-medium text-slate-100">${selected.cost.toLocaleString()}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3">
                    <p className="text-xs text-slate-500">Technician</p>
                    <p className="mt-1 font-medium text-slate-100">{selected.technician}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3">
                    <p className="text-xs text-slate-500">Status</p>
                    <p className={`mt-1 font-medium ${STATUS_TONE[selected.status]}`}>{selected.status}</p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3">
                  <p className="text-xs text-slate-500">Notes</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{selected.notes}</p>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">No work order selected.</p>
            )}
          </div>

          <div className="panel p-5">
            <SectionTitle title="Maintenance Mix" sub="Work orders by type" />
            <BarChart data={byType} color="#38bdf8" height={150} />
          </div>
        </div>
      </div>
    </div>
  );
}
