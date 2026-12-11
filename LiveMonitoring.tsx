import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowLeft, Gauge, Radio, Thermometer, Waves } from 'lucide-react';
import type { Machine } from '@/lib/data';
import { makeLiveSeries, driftMachine } from '@/lib/data';
import { SectionTitle, StatusBadge, Progress } from '@/components/ui';
import { LineChart, Sparkline } from '@/components/charts';

export default function LiveMonitoring({
  machine, machines, onSelectMachine,
}: {
  machine: Machine | null;
  machines: Machine[];
  onSelectMachine: (m: Machine) => void;
}) {
  const [live, setLive] = useState<Machine | null>(machine);
  const [series, setSeries] = useState(() => (machine ? makeLiveSeries(machine) : []));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!machine) return;
    setLive(machine);
    setSeries(makeLiveSeries(machine));
  }, [machine]);

  useEffect(() => {
    if (paused || !live) return;
    const id = setInterval(() => {
      setLive((prev) => (prev ? driftMachine(prev) : prev));
      setSeries((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        const temp = Math.min(110, Math.max(35, last.temp + (Math.random() - 0.5) * 2.4));
        const vib = Math.min(10, Math.max(0.4, last.vib + (Math.random() - 0.5) * 0.5));
        next.shift();
        next.push({ t: new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }), temp, vib });
        return next;
      });
    }, 2000);
    return () => clearInterval(id);
  }, [paused, live !== null]);

  const tempSeries = useMemo(() => series.map((s) => ({ t: s.t, value: s.temp })), [series]);
  const vibSeries = useMemo(() => series.map((s) => ({ t: s.t, value: s.vib })), [series]);

  if (!live) {
    return (
      <div className="space-y-5">
        <SectionTitle title="Live Sensor Monitoring" sub="Select a machine to open its real-time telemetry stream" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {machines.map((m) => (
            <button key={m.id} onClick={() => onSelectMachine(m)} className="panel panel-hover p-4 text-left">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-100">{m.name}</p>
                <span className={`h-2 w-2 rounded-full ${m.status === 'critical' ? 'bg-red-500' : m.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'} animate-pulse-dot`} />
              </div>
              <p className="mt-1 text-xs text-slate-500">{m.id} · {m.type}</p>
              <p className="mt-3 font-mono text-xs text-slate-400">{m.temperature}°C · {m.vibration} mm/s</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const isLive = !paused;

  return (
    <div className="space-y-5">
      <button onClick={() => onSelectMachine(null as unknown as Machine)} className="btn-ghost">
        <ArrowLeft className="h-4 w-4" /> All sensors
      </button>

      <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="rounded-2xl border border-slate-700 bg-ink-900 p-3">
              <Radio className={`h-6 w-6 ${live.status === 'critical' ? 'text-red-400' : live.status === 'warning' ? 'text-amber-400' : 'text-emerald-400'}`} />
            </div>
            {isLive && <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3"><span className="absolute h-3 w-3 rounded-full bg-accent-400 opacity-60 animate-ping" /><span className="h-3 w-3 rounded-full bg-accent-400" /></span>}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-50">{live.name}</h2>
            <p className="text-sm text-slate-500">{live.id} · {live.type} · {live.location} · S/N {live.serial}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={live.status} />
          <button onClick={() => setPaused(!paused)} className={isLive ? 'btn-ghost' : 'btn-primary'}>
            <Activity className="h-4 w-4" /> {isLive ? 'Pause stream' : 'Resume stream'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { icon: Thermometer, label: 'Temperature', value: `${live.temperature}`, unit: '°C', tone: live.temperature > 85 ? 'text-red-400' : live.temperature > 70 ? 'text-amber-400' : 'text-emerald-400' },
          { icon: Waves, label: 'Vibration RMS', value: `${live.vibration}`, unit: 'mm/s', tone: live.vibration > 6 ? 'text-red-400' : live.vibration > 3.5 ? 'text-amber-400' : 'text-emerald-400' },
          { icon: Gauge, label: 'Load', value: `${live.load}`, unit: '%', tone: 'text-accent-400' },
          { icon: Activity, label: 'Health index', value: `${Math.round(live.health)}`, unit: '%', tone: live.health < 45 ? 'text-red-400' : live.health < 70 ? 'text-amber-400' : 'text-emerald-400' },
        ].map(({ icon: Icon, label, value, unit, tone }) => (
          <div key={label} className="panel p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <Icon className={`h-4 w-4 ${tone}`} />
            </div>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-50">
              {value}<span className="ml-1 text-sm font-medium text-slate-500">{unit}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="panel p-5">
          <SectionTitle title="Temperature — Real-time" sub="2s polling · ESP32 DHT22 + thermocouple" />
          <LineChart data={tempSeries} color="#38bdf8" suffix="°C" band={{ from: 85, to: 110 }} height={200} />
        </div>
        <div className="panel p-5">
          <SectionTitle title="Vibration — Real-time" sub="2s polling · ADXL345 accelerometer" />
          <LineChart data={vibSeries} color="#a78bfa" suffix=" mm/s" band={{ from: 6, to: 10 }} height={200} />
        </div>
      </div>

      <div className="panel p-5">
        <SectionTitle title="Sensor Channels" sub="All connected probes on this unit" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { name: 'Surface thermocouple', trend: series.slice(-16).map((s) => s.temp), color: '#38bdf8', reading: `${live.temperature}°C` },
            { name: 'Axial accelerometer', trend: series.slice(-16).map((s) => s.vib), color: '#a78bfa', reading: `${live.vibration} mm/s` },
            { name: 'Load cell', trend: series.map((s) => live.load + (s.temp % 5)), color: '#34d399', reading: `${live.load}%` },
          ].map((ch) => (
            <div key={ch.name} className="rounded-xl border border-slate-800 bg-ink-900/60 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{ch.name}</span>
                <span className="font-mono text-slate-200">{ch.reading}</span>
              </div>
              <div className="mt-2"><Sparkline data={ch.trend} color={ch.color} height={40} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-5">
        <SectionTitle title="Thresholds" sub="Configured alarm limits for this unit" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { label: 'Temperature limit', value: 85, current: live.temperature, unit: '°C' },
            { label: 'Vibration limit', value: 6, current: live.vibration, unit: ' mm/s' },
            { label: 'Min health index', value: 60, current: Math.round(live.health), unit: '%' },
          ].map((t) => (
            <div key={t.label} className="rounded-xl border border-slate-800 bg-ink-900/60 p-4">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{t.label}</span>
                <span className="font-mono text-slate-500">limit {t.value}{t.unit}</span>
              </div>
              <div className="mt-3">
                <Progress value={(t.current / t.value) * 100} tone={t.current > t.value ? 'bad' : t.current > t.value * 0.85 ? 'warn' : 'ok'} />
                <p className="mt-2 font-mono text-xs text-slate-400">current {t.current}{t.unit}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
