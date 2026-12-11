import { useState } from 'react';
import { Activity, Cpu, Lock, Mail, ShieldCheck, User, Waves, Gauge, BellRing } from 'lucide-react';

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('demo@smartpredict.io');
  const [password, setPassword] = useState('demo1234');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(onLogin, 700);
  };

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden flex-1 overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-gradient-to-br from-ink-900 via-ink-950 to-ink-900" />
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="relative p-10">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-b from-accent-400 to-accent-600 p-2.5 shadow-glow">
              <Activity className="h-6 w-6 text-ink-950" strokeWidth={2.5} />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-slate-50">SmartPredict</span>
          </div>
        </div>
        <div className="relative max-w-lg p-10">
          <h1 className="font-display text-4xl font-bold leading-tight text-slate-50">
            Predict failures before they happen.
          </h1>
          <p className="mt-4 text-slate-400">
            IoT-powered predictive maintenance for industrial equipment. Monitor ESP32 sensor telemetry in real time and let the AI engine schedule maintenance before downtime costs you.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: Waves, label: 'Live sensor streams' },
              { icon: Cpu, label: 'AI failure prediction' },
              { icon: ShieldCheck, label: 'Prevent downtime' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="panel p-4">
                <Icon className="h-5 w-5 text-accent-400" />
                <p className="mt-3 text-xs font-medium text-slate-300">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center gap-6 p-10 font-mono text-xs text-slate-500">
          <span className="flex items-center gap-2"><Gauge className="h-3.5 w-3.5 text-emerald-400" /> 24 machines connected</span>
          <span className="flex items-center gap-2"><BellRing className="h-3.5 w-3.5 text-amber-400" /> 6 active alerts</span>
        </div>
      </div>

      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-[520px] lg:border-l lg:border-slate-800/60 lg:bg-ink-900/40">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-gradient-to-b from-accent-400 to-accent-600 p-2">
              <Activity className="h-5 w-5 text-ink-950" strokeWidth={2.5} />
            </div>
            <span className="font-display text-lg font-bold text-slate-50">SmartPredict</span>
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-50">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'login' ? 'Sign in to access your plant dashboard.' : 'Set up your operator account in seconds.'}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === 'signup' && (
              <div className="relative animate-fade-up">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="input-dark pl-10" />
              </div>
            )}
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="input-dark pl-10" />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input-dark pl-10" />
            </div>

            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-400 hover:text-slate-300">
                  <input type="checkbox" defaultChecked className="h-3.5 w-3.5 rounded border-slate-600 bg-ink-900 accent-sky-500" />
                  Remember me
                </label>
                <a href="#" className="font-medium text-accent-400 hover:text-accent-300">Forgot password?</a>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" /> Signing in…</span>
              ) : mode === 'login' ? 'Sign in to dashboard' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="font-semibold text-accent-400 hover:text-accent-300">
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
