import { useMemo, useState, type ReactNode } from 'react';

export interface Point {
  t: string;
  value: number;
  value2?: number;
}

interface LineChartProps {
  data: Point[];
  color?: string;
  color2?: string;
  height?: number;
  yMin?: number;
  yMax?: number;
  suffix?: string;
  suffix2?: string;
  band?: { from: number; to: number };
}

function buildPath(data: Point[], w: number, h: number, min: number, max: number, key: 'value' | 'value2') {
  const range = max - min || 1;
  const step = w / Math.max(1, data.length - 1);
  return data
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(h - ((p[key] ?? 0) - min) / range * h).toFixed(1)}`)
    .join(' ');
}

export function LineChart({
  data, color = '#38bdf8', color2, height = 220, yMin, yMax, suffix = '', suffix2 = '', band,
}: LineChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = height;
  const pad = { l: 38, r: 12, t: 12, b: 22 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const { min, max } = useMemo(() => {
    const vals = data.flatMap((d) => [d.value, d.value2 ?? d.value]);
    let lo = Math.min(...vals);
    let hi = Math.max(...vals);
    if (band) {
      lo = Math.min(lo, band.from);
      hi = Math.max(hi, band.to);
    }
    if (yMin !== undefined) lo = Math.min(lo, yMin);
    if (yMax !== undefined) hi = Math.max(hi, yMax);
    const padv = (hi - lo) * 0.12 || 1;
    return { min: lo - padv, max: hi + padv };
  }, [data, yMin, yMax, band]);

  const px = (i: number) => pad.l + (i * iw) / Math.max(1, data.length - 1);
  const py = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;

  const path = buildPath(data.map((d) => ({ ...d, t: d.t })), iw, ih, min, max, 'value');
  const path2 = color2 && data[0]?.value2 !== undefined ? buildPath(data.map((d) => ({ ...d, t: d.t })), iw, ih, min, max, 'value2') : null;
  const area = `${path} L${(iw).toFixed(1)},${ih} L0,${ih} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => min + f * (max - min));

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * W;
          const i = Math.round(((x - pad.l) / iw) * (data.length - 1));
          setHover(Math.max(0, Math.min(data.length - 1, i)));
        }}
      >
        <defs>
          <linearGradient id={`grad-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform={`translate(${pad.l},${pad.t})`}>
          {band && (
            <rect x={0} y={py(band.to)} width={iw} height={Math.max(0, py(band.from) - py(band.to))} fill="#ef4444" opacity="0.07" />
          )}
          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={0} x2={iw} y1={py(t)} y2={py(t)} stroke="#1e293b" strokeDasharray="3 4" strokeWidth="1" />
              <text x={-8} y={py(t) + 3} fill="#64748b" fontSize="10" textAnchor="end" fontFamily="JetBrains Mono, monospace">
                {t.toFixed(0)}
              </text>
            </g>
          ))}
          {path && <path d={area} fill={`url(#grad-${color.slice(1)})`} />}
          <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {path2 && <path d={path2} fill="none" stroke={color2} strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" />}
          {hover !== null && data[hover] && (
            <g>
              <line x1={px(hover) - pad.l} x2={px(hover) - pad.l} y1={0} y2={ih} stroke="#475569" strokeWidth="1" />
              <circle cx={px(hover) - pad.l} cy={py(data[hover].value)} r="4" fill={color} stroke="#0f1729" strokeWidth="2" />
              {data[hover].value2 !== undefined && <circle cx={px(hover) - pad.l} cy={py(data[hover].value2!)} r="4" fill={color2} stroke="#0f1729" strokeWidth="2" />}
            </g>
          )}
          <text x={0} y={ih + 16} fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">{data[0]?.t}</text>
          <text x={iw} y={ih + 16} fill="#64748b" fontSize="10" textAnchor="end" fontFamily="JetBrains Mono, monospace">{data[data.length - 1]?.t}</text>
        </g>
      </svg>
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-slate-700 bg-ink-900/95 px-3 py-2 text-xs shadow-xl"
          style={{ left: `${Math.min(75, (hover / Math.max(1, data.length - 1)) * 100)}%` }}
        >
          <p className="font-mono text-slate-400">{data[hover].t}</p>
          <p className="mt-1 font-semibold" style={{ color }}>{data[hover].value}{suffix}</p>
          {data[hover].value2 !== undefined && <p className="font-semibold" style={{ color: color2 }}>{data[hover].value2}{suffix2}</p>}
        </div>
      )}
    </div>
  );
}

export function Sparkline({ data, color = '#38bdf8', height = 36 }: { data: number[]; color?: string; height?: number }) {
  const W = 120;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = W / Math.max(1, data.length - 1);
  const path = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(height - ((v - min) / range) * (height - 4) - 2).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${height}`} style={{ height }} className="w-full">
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function DonutChart({
  segments, size = 180, thickness = 22, center,
}: {
  segments: { label: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  center?: ReactNode;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e293b" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${(frac * c).toFixed(1)} ${c.toFixed(1)}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              className="transition-all duration-700"
            />
          );
          offset += frac * c;
          return el;
        })}
      </svg>
      {center && <div className="absolute inset-0 flex flex-col items-center justify-center">{center}</div>}
    </div>
  );
}

export function BarChart({
  data, color = '#38bdf8', suffix = '', height = 220,
}: {
  data: { label: string; value: number }[];
  color?: string;
  suffix?: string;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value)) || 1;
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div
          key={i}
          className="group relative flex h-full flex-1 flex-col justify-end"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(null)}
        >
          {hover === i && (
            <div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-700 bg-ink-900/95 px-2 py-1 text-xs font-semibold text-slate-100 shadow-xl">
              {d.value}{suffix}
            </div>
          )}
          <div
            className="w-full rounded-t-md transition-all duration-300 group-hover:brightness-125"
            style={{
              height: `${(d.value / max) * 82}%`,
              background: hover === i ? color : `${color}b0`,
            }}
          />
          <span className="mt-1.5 truncate text-center text-[10px] text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
