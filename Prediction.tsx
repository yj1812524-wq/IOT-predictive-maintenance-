import { useState } from 'react';
import { BrainCircuit, ChevronRight, Clock, Sparkles, Target } from 'lucide-react';
import type { Prediction } from '@/lib/data';
import { initialPredictions } from '@/lib/data';
import { RiskBadge, SectionTitle, Progress } from '@/components/ui';
import { BarChart } from '@/components/charts';

export default function Prediction() {
  const [selected, setSelected] = useState<Prediction>(initialPredictions[0]);
  const [running, setRunning] = useState(false);

  const runInference = () => {
    setRunning(true);
    setTimeout(() => setRunning(false), 900);
  };

  const sorted = [...initialPredictions].sort((a, b) => b.failureRisk - a.failureRisk);
  const barData = sorted.map((p) => ({ label: p.machineName.split(' ').slice(-2).join(' '), value: p.failureRisk }));

  return (
    <div className="space-y-5">
      <div className="panel relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-gradient-to-b from-accent-400 to-accent-600 p-3 shadow-glow">
              <BrainCircuit className="h-7 w-7 text-ink-950" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-50">AI Failure Prediction Engine</h2>
              <p className="text-sm text-slate-500">Random Forest + LSTM ensemble trained on 2.4M sensor readings</p>
            </div>
          </div>
          <button onClick={runInference} className="btn-primary" disabled={running}>
            <Sparkles className="h-4 w-4" /> {running ? 'Running inference…' : 'Run prediction scan'}
          </button>
        </div>
        {running && (
          <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
            <div className="h-full w-1/3 bg-accent-400 animate-scan" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="panel p-5 xl:col-span-2">
          <SectionTitle title="Ranked Predictions" sub="Sorted by failure risk" />
          <div className="space-y-2">
            {sorted.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                  selected.id === p.id ? 'border-accent-500/40 bg-accent-500/5 shadow-glow' : 'border-slate-800 bg-ink-900/50 hover:border-slate-700 hover:bg-ink-700/40'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-slate-100">{p.machineName}</p>
                    <RiskBadge risk={p.failureRisk} />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{p.predictedFailure} · {p.timeHorizon}</p>
                </div>
                <div className="text-right">
                  <p className={`font-display text-lg font-bold tabular-nums ${p.failureRisk >= 70 ? 'text-red-400' : p.failureRisk >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>{p.failureRisk}%</p>
                  <p className="text-[10px] text-slate-500">risk</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 xl:col-span-3">
          <div className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">Selected unit</p>
                <h3 className="mt-1 font-display text-lg font-bold text-slate-50">{selected.machineName}</h3>
                <p className="text-sm text-slate-500">{selected.machineId}</p>
              </div>
              <div className="flex gap-3">
                <div className="rounded-xl border border-slate-800 bg-ink-900/60 px-4 py-3 text-center">
                  <p className="flex items-center justify-center gap-1 font-display text-xl font-bold text-slate-50"><Clock className="h-4 w-4 text-accent-400" />{selected.timeHorizon}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">to failure</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-ink-900/60 px-4 py-3 text-center">
                  <p className="flex items-center justify-center gap-1 font-display text-xl font-bold text-slate-50"><Target className="h-4 w-4 text-emerald-400" />{Math.round(selected.confidence * 100)}%</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">confidence</p>
                </div>
              </div>
            </div>
            <div className="mt-5">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Predicted failure mode: <span className="font-medium text-slate-200">{selected.predictedFailure}</span></span>
                <span className="font-mono text-slate-400">{selected.failureRisk}% risk</span>
              </div>
              <Progress value={selected.failureRisk} tone={selected.failureRisk >= 70 ? 'bad' : selected.failureRisk >= 40 ? 'warn' : 'ok'} />
            </div>
          </div>

          <div className="panel p-5">
            <SectionTitle title="Contributing Factors" sub="Feature importance from the model" />
            <div className="space-y-3">
              {selected.contributingFactors.map((f) => (
                <div key={f.factor}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">{f.factor}</span>
                    <span className="font-mono text-slate-500">{Math.round(f.impact * 100)}%</span>
                  </div>
                  <Progress value={f.impact * 100} tone="accent" />
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-5">
            <SectionTitle title="Fleet Risk Comparison" sub="Failure risk across monitored units" />
            <BarChart data={barData} color="#f87171" suffix="%" height={170} />
          </div>
        </div>
      </div>
    </div>
  );
}
