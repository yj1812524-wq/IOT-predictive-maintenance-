import { useMemo, useState } from 'react';
import { ChevronRight, Filter, MapPin, Plus, Search } from 'lucide-react';
import type { Machine, Status } from '@/lib/data';
import { SectionTitle, StatusBadge, Progress } from '@/components/ui';

interface Props {
  machines: Machine[];
  filter: 'all' | Status;
  setFilter: (f: 'all' | Status) => void;
  onSelectMachine: (m: Machine) => void;
}

const FILTERS: { key: 'all' | Status; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'healthy', label: 'Healthy' },
  { key: 'warning', label: 'Warning' },
  { key: 'critical', label: 'Critical' },
];

export default function Machines({ machines, filter, setFilter, onSelectMachine }: Props) {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('all');

  const locations = useMemo(() => ['all', ...Array.from(new Set(machines.map((m) => m.location)))], [machines]);

  const filtered = useMemo(
    () => machines.filter((m) =>
      (filter === 'all' || m.status === filter) &&
      (location === 'all' || m.location === location) &&
      (m.name.toLowerCase().includes(query.toLowerCase()) || m.id.toLowerCase().includes(query.toLowerCase()) || m.type.toLowerCase().includes(query.toLowerCase())),
    ),
    [machines, filter, location, query],
  );

  return (
    <div className="space-y-5">
      <div className="panel p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, ID or type…" className="input-dark pl-10" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  filter === f.key ? 'bg-accent-500/15 text-accent-300 ring-1 ring-accent-500/40' : 'text-slate-400 hover:bg-ink-700/60 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <select value={location} onChange={(e) => setLocation(e.target.value)} className="input-dark w-auto cursor-pointer py-2 text-xs">
            {locations.map((l) => <option key={l} value={l}>{l === 'all' ? 'All locations' : l}</option>)}
          </select>
          <button className="btn-primary ml-auto">
            <Plus className="h-4 w-4" /> Add Machine
          </button>
        </div>
      </div>

      <SectionTitle title={`Machine Fleet — ${filtered.length} units`} sub="Click any machine to open its live sensor monitoring" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((m) => (
          <button key={m.id} onClick={() => onSelectMachine(m)} className="panel panel-hover group p-5 text-left">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display font-semibold text-slate-100">{m.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" /> {m.location}</p>
              </div>
              <StatusBadge status={m.status} size="sm" />
            </div>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-500">Health index</span>
                <span className="font-mono text-slate-300">{Math.round(m.health)}%</span>
              </div>
              <Progress value={m.health} tone={m.status === 'critical' ? 'bad' : m.status === 'warning' ? 'warn' : 'ok'} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Temp', val: `${m.temperature}°C` },
                { label: 'Vib', val: `${m.vibration}` },
                { label: 'Load', val: `${m.load}%` },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-slate-800 bg-ink-900/60 py-2">
                  <p className="font-mono text-sm text-slate-200">{s.val}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800/60 pt-3 text-xs text-slate-500">
              <span>{m.type} · {m.id}</span>
              <ChevronRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="panel flex flex-col items-center gap-2 py-16 text-center">
          <Search className="h-8 w-8 text-slate-600" />
          <p className="text-sm text-slate-400">No machines match your filters.</p>
        </div>
      )}
    </div>
  );
}
