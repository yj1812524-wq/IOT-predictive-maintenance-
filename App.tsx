import { useEffect, useMemo, useState } from 'react';
import {
  Activity, BarChart3, Bell, BellRing, Bot, LayoutDashboard, LogOut, Menu, Radio, Search, Settings, User, Wrench, X, Gauge,
} from 'lucide-react';
import type { Alert, MaintenanceRecord, Machine, Status } from '@/lib/data';
import {
  initialAlerts as baseAlerts, initialMaintenance as baseMaintenance, initialMachines, driftMachine,
} from '@/lib/data';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Machines from '@/pages/Machines';
import LiveMonitoring from '@/pages/LiveMonitoring';
import Prediction from '@/pages/Prediction';
import Alerts from '@/pages/Alerts';
import Maintenance from '@/pages/Maintenance';
import Reports from '@/pages/Reports';
import Profile from '@/pages/Profile';

type Page = 'dashboard' | 'machines' | 'monitoring' | 'prediction' | 'alerts' | 'maintenance' | 'reports' | 'profile';

const NAV: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'machines', label: 'Machine Management', icon: Gauge },
  { id: 'monitoring', label: 'Live Monitoring', icon: Radio },
  { id: 'prediction', label: 'AI Prediction', icon: Bot },
  { id: 'alerts', label: 'Alerts', icon: BellRing },
  { id: 'maintenance', label: 'Maintenance History', icon: Wrench },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
];

const TITLES: Record<Page, { title: string; sub: string }> = {
  dashboard: { title: 'Main Dashboard', sub: 'Fleet health at a glance — live simulated telemetry' },
  machines: { title: 'Machine Management', sub: 'Browse, filter and inspect every connected machine' },
  monitoring: { title: 'Live Sensor Monitoring', sub: 'Real-time telemetry streamed from ESP32 sensor nodes' },
  prediction: { title: 'AI Prediction', sub: 'Machine-learning failure forecasts for monitored units' },
  alerts: { title: 'Alerts & Notifications', sub: 'Threshold breaches and predictive warnings' },
  maintenance: { title: 'Maintenance History', sub: 'Work orders, technicians and costs' },
  reports: { title: 'Reports & Analytics', sub: 'Reliability metrics and maintenance economics' },
  profile: { title: 'User Profile', sub: 'Your account and notification preferences' },
};

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState<Page>('dashboard');
  const [machines, setMachines] = useState<Machine[]>(initialMachines);
  const [alerts, setAlerts] = useState<Alert[]>(baseAlerts);
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>(baseMaintenance);
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    if (!authed) return;
    const id = setInterval(() => {
      setMachines((prev) => prev.map((m) => (m.status === 'healthy' ? driftMachine(m) : m)));
    }, 4000);
    return () => clearInterval(id);
  }, [authed]);

  const selectedMachine = machines.find((m) => m.id === selectedMachineId) ?? null;
  const unack = alerts.filter((a) => !a.acknowledged).length;

  const navigate = (p: Page) => {
    setPage(p);
    setSidebarOpen(false);
    setShowSearchResults(false);
  };

  const openMachineMonitoring = (m: Machine | null) => {
    setSelectedMachineId(m ? m.id : null);
    navigate('monitoring');
  };

  const handleFilter = (f: 'all' | Status) => {
    setFilter(f);
    navigate('machines');
  };

  const searchMatches = useMemo(() => {
    if (search.trim().length < 2) return [];
    const q = search.toLowerCase();
    return machines.filter((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)).slice(0, 6);
  }, [search, machines]);

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="rounded-xl bg-gradient-to-b from-accent-400 to-accent-600 p-2 shadow-glow">
          <Activity className="h-5 w-5 text-ink-950" strokeWidth={2.5} />
        </div>
        <div>
          <p className="font-display text-base font-bold tracking-tight text-slate-50">SmartPredict</p>
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Predictive Maintenance</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-accent-500/15 to-transparent font-semibold text-accent-300 shadow-[inset_2px_0_0_0_theme(colors.accent.400)]'
                  : 'text-slate-400 hover:bg-ink-700/40 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-4.5 w-4.5 h-[18px] w-[18px] ${active ? 'text-accent-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="flex-1 text-left">{label}</span>
              {id === 'alerts' && unack > 0 && (
                <span className="rounded-full bg-red-500/90 px-1.5 py-0.5 text-[10px] font-bold text-white">{unack}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/60 p-3">
        <div className="panel flex items-center gap-3 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-b from-accent-400 to-accent-600 font-display text-xs font-bold text-ink-950">AM</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-200">Arjun Mehta</p>
            <p className="truncate text-[10px] text-slate-500">Reliability Engineer</p>
          </div>
          <button onClick={() => setAuthed(false)} title="Sign out" className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-ink-700 hover:text-red-400">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-800/60 bg-ink-900/80 backdrop-blur lg:block">
        {sidebar}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-slate-800 bg-ink-900 animate-fade-up">
            <button onClick={() => setSidebarOpen(false)} className="absolute right-3 top-5 rounded-lg p-2 text-slate-400 hover:bg-ink-700">
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-800/60 bg-ink-950/80 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-400 hover:bg-ink-700 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden max-w-sm flex-1 md:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setShowSearchResults(true); }}
                onFocus={() => setShowSearchResults(true)}
                placeholder="Search machines…"
                className="input-dark py-2 pl-10 text-xs"
              />
              {showSearchResults && searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-slate-700 bg-ink-900 shadow-2xl">
                  {searchMatches.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { openMachineMonitoring(m); setSearch(''); }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-ink-700/60"
                    >
                      <span>{m.name}</span>
                      <span className="font-mono text-xs text-slate-500">{m.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={() => navigate('alerts')} className="relative rounded-xl border border-slate-700/80 bg-ink-800/60 p-2.5 text-slate-400 transition-all hover:border-slate-600 hover:text-slate-100">
                <Bell className="h-4 w-4" />
                {unack > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unack}</span>}
              </button>
              <button onClick={() => navigate('profile')} className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-b from-accent-400 to-accent-600 font-display text-xs font-bold text-ink-950 transition-transform hover:scale-105">
                AM
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50">{TITLES[page].title}</h1>
              <p className="mt-1 text-sm text-slate-500">{TITLES[page].sub}</p>
            </div>

            <div key={page} className="animate-fade-up">
              {page === 'dashboard' && <Dashboard machines={machines} alerts={alerts} onSelectMachine={openMachineMonitoring} onFilter={handleFilter} />}
              {page === 'machines' && <Machines machines={machines} filter={filter} setFilter={setFilter} onSelectMachine={openMachineMonitoring} />}
              {page === 'monitoring' && <LiveMonitoring machine={selectedMachine} machines={machines} onSelectMachine={openMachineMonitoring} />}
              {page === 'prediction' && <Prediction />}
              {page === 'alerts' && (
                <Alerts
                  alerts={alerts}
                  onAcknowledge={(id) => setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)))}
                  onAcknowledgeAll={() => setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })))}
                />
              )}
              {page === 'maintenance' && (
                <Maintenance
                  records={maintenance}
                  onAddRecord={() => {
                    const m = machines[Math.floor(Math.random() * machines.length)];
                    setMaintenance((prev) => [
                      { id: `WO-${2232 + prev.length}`, machineId: m.id, machineName: m.name, type: 'Predictive', technician: 'R. Sharma', date: new Date().toISOString().slice(0, 10), duration: '2h 00m', cost: 450, notes: 'Auto-generated from AI prediction scan', status: 'Scheduled' },
                      ...prev,
                    ]);
                  }}
                />
              )}
              {page === 'reports' && <Reports machines={machines} maintenance={maintenance} />}
              {page === 'profile' && <Profile onLogout={() => setAuthed(false)} />}
            </div>
          </div>
        </main>

        <footer className="border-t border-slate-800/60 px-6 py-4 text-center text-xs text-slate-600">
          SmartPredict · IoT-Based Predictive Maintenance · Prototype with simulated sensor data — ready for ESP32, Flask and ML integration
        </footer>
      </div>

      <button
        onClick={() => navigate('monitoring')}
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-gradient-to-b from-accent-400 to-accent-600 px-4 py-3 text-sm font-semibold text-ink-950 shadow-glow transition-transform hover:scale-105 lg:hidden"
      >
        <Radio className="h-4 w-4" /> Live
      </button>
    </div>
  );
}
