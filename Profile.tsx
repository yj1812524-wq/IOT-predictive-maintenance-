import { useState } from 'react';
import { Bell, Check, KeyRound, LogOut, Shield, User } from 'lucide-react';

export default function Profile({ onLogout }: { onLogout: () => void }) {
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState('Arjun Mehta');
  const [email, setEmail] = useState('arjun.mehta@smartpredict.io');
  const [role] = useState('Plant Reliability Engineer');
  const [prefs, setPrefs] = useState({ critical: true, warnings: true, daily: false, predictions: true });

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="panel relative overflow-hidden p-6">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-accent-500/15 via-transparent to-emerald-500/10" />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-b from-accent-400 to-accent-600 font-display text-2xl font-bold text-ink-950 shadow-glow">
            AM
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold text-slate-50">{name}</h2>
            <p className="text-sm text-slate-500">{role} · SmartPredict Plant A &amp; B</p>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full border border-accent-500/30 bg-accent-500/10 px-2.5 py-0.5 text-accent-300">Admin access</span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-400">MFA enabled</span>
              <span className="rounded-full border border-slate-700 bg-ink-900 px-2.5 py-0.5 text-slate-400">Member since Mar 2025</span>
            </div>
          </div>
          <button onClick={onLogout} className="btn-ghost"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="panel p-5">
          <h3 className="mb-4 flex items-center gap-2 font-display font-semibold text-slate-100"><User className="h-4 w-4 text-accent-400" /> Personal information</h3>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="input-dark" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-dark" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Role</label>
              <input value={role} disabled className="input-dark opacity-60" />
            </div>
            <button onClick={save} className="btn-primary w-full">
              {saved ? <><Check className="h-4 w-4" /> Saved</> : 'Save changes'}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="panel p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display font-semibold text-slate-100"><Bell className="h-4 w-4 text-accent-400" /> Notification preferences</h3>
            <div className="space-y-3">
              {[
                { key: 'critical' as const, label: 'Critical machine alerts', desc: 'Push + email immediately' },
                { key: 'warnings' as const, label: 'Warning threshold alerts', desc: 'Email within 5 minutes' },
                { key: 'predictions' as const, label: 'AI prediction summaries', desc: 'When risk rises above 40%' },
                { key: 'daily' as const, label: 'Daily fleet digest', desc: 'Summary at 08:00 plant time' },
              ].map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPrefs({ ...prefs, [p.key]: !prefs[p.key] })}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-ink-900/60 p-3 text-left transition-colors hover:border-slate-700"
                >
                  <span>
                    <span className="block text-sm text-slate-200">{p.label}</span>
                    <span className="block text-xs text-slate-500">{p.desc}</span>
                  </span>
                  <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${prefs[p.key] ? 'bg-accent-500' : 'bg-slate-700'}`}>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${prefs[p.key] ? 'left-[18px]' : 'left-0.5'}`} />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="panel p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display font-semibold text-slate-100"><Shield className="h-4 w-4 text-accent-400" /> Security</h3>
            <div className="space-y-3">
              <button className="btn-ghost w-full justify-start"><KeyRound className="h-4 w-4" /> Change password</button>
              <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3 text-xs leading-relaxed text-slate-400">
                Sessions are simulated in this prototype. In production, sign-in uses Supabase Auth with per-device session tokens.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
