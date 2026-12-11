export type Status = 'healthy' | 'warning' | 'critical';

export interface Machine {
  id: string;
  name: string;
  location: string;
  type: string;
  status: Status;
  health: number; // 0-100
  temperature: number; // °C
  vibration: number; // mm/s
  load: number; // %
  uptime: number; // %
  lastMaintenance: string;
  serial: string;
}

export interface Alert {
  id: string;
  machineId: string;
  machineName: string;
  severity: Status;
  message: string;
  time: string;
  acknowledged: boolean;
}

export interface MaintenanceRecord {
  id: string;
  machineId: string;
  machineName: string;
  type: 'Preventive' | 'Corrective' | 'Predictive' | 'Inspection';
  technician: string;
  date: string;
  duration: string;
  cost: number;
  notes: string;
  status: 'Completed' | 'Scheduled' | 'In Progress';
}

export interface Prediction {
  id: string;
  machineId: string;
  machineName: string;
  failureRisk: number; // %
  predictedFailure: string;
  timeHorizon: string;
  confidence: number;
  contributingFactors: { factor: string; impact: number }[];
}

const FIRST = ['CNC', 'Hydraulic', 'Conveyor', 'Compressor', 'Pump', 'Motor', 'Boiler', 'Turbine', 'Extruder', 'Crusher', 'Generator', 'Lathe'];
const SECOND = ['Press A2', 'Unit 03', 'Line 1', 'Assembly X', 'Bay 7', 'Stream B', 'Rig 12', 'Deck 4'];
const TYPES = ['Spindle Drive', 'Rotary Equipment', 'Material Handling', 'Air Systems', 'Fluid Systems', 'Power Systems'];
const LOCATIONS = ['Plant A – Machining', 'Plant A – Assembly', 'Plant B – Utilities', 'Plant B – Powerhouse'];
const TECHS = ['R. Sharma', 'A. Verma', 'K. Iyer', 'M. Khan', 'S. Patil', 'D. Coster'];

function mulberry(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry(42);

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function makeMachines(): Machine[] {
  const machines: Machine[] = [];
  for (let i = 0; i < 24; i++) {
    // Force overall counts: 18 healthy, 4 warning, 2 critical
    const status: Status = i < 18 ? 'healthy' : i < 22 ? 'warning' : 'critical';
    const base =
      status === 'healthy'
        ? { health: 88 + rand() * 11, temp: 52 + rand() * 14, vib: 1.1 + rand() * 1.6 }
        : status === 'warning'
          ? { health: 62 + rand() * 14, temp: 72 + rand() * 12, vib: 3.6 + rand() * 1.8 }
          : { health: 28 + rand() * 16, temp: 88 + rand() * 14, vib: 6.4 + rand() * 2.4 };
    machines.push({
      id: `MCH-${String(i + 1).padStart(3, '0')}`,
      name: `${pick(FIRST)} ${pick(SECOND)}`,
      type: pick(TYPES),
      location: pick(LOCATIONS),
      status,
      health: Math.round(base.health),
      temperature: +base.temp.toFixed(1),
      vibration: +base.vib.toFixed(2),
      load: Math.round(35 + rand() * 55),
      uptime: +(96 + rand() * 3.9).toFixed(1),
      lastMaintenance: `${10 + Math.floor(rand() * 80)} days ago`,
      serial: `SP-${(10000 + Math.floor(rand() * 89999)).toString()}`,
    });
  }
  return machines;
}

export const initialMachines: Machine[] = makeMachines();

export const initialAlerts: Alert[] = [
  { id: 'AL-1041', machineId: 'MCH-023', machineName: 'Turbine Rig 12', severity: 'critical', message: 'Vibration spiked to 8.4 mm/s — bearing failure imminent', time: '2 min ago', acknowledged: false },
  { id: 'AL-1040', machineId: 'MCH-024', machineName: 'Generator Deck 4', severity: 'critical', message: 'Winding temperature crossed 92°C shutdown threshold', time: '11 min ago', acknowledged: false },
  { id: 'AL-1039', machineId: 'MCH-019', machineName: 'Compressor Bay 7', severity: 'warning', message: 'Discharge temperature trending 14% above baseline', time: '26 min ago', acknowledged: false },
  { id: 'AL-1038', machineId: 'MCH-020', machineName: 'Extruder Stream B', severity: 'warning', message: 'Vibration RMS exceeded ISO 10816 zone B', time: '1 hr ago', acknowledged: true },
  { id: 'AL-1037', machineId: 'MCH-021', machineName: 'Crusher Line 1', severity: 'warning', message: 'Lubrication pressure dropped below 3.2 bar', time: '2 hr ago', acknowledged: false },
  { id: 'AL-1036', machineId: 'MCH-022', machineName: 'Lathe Bay 7', severity: 'warning', message: 'Spindle load fluctuation detected at idle', time: '3 hr ago', acknowledged: true },
  { id: 'AL-1035', machineId: 'MCH-004', machineName: 'Conveyor Line 1', severity: 'healthy', message: 'Predictive model: maintenance window recommended in 6 days', time: '5 hr ago', acknowledged: true },
  { id: 'AL-1034', machineId: 'MCH-009', machineName: 'Pump Bay 7', severity: 'healthy', message: 'Sensor firmware update completed successfully', time: '8 hr ago', acknowledged: true },
];

export const initialMaintenance: MaintenanceRecord[] = [
  { id: 'WO-2231', machineId: 'MCH-023', machineName: 'Turbine Rig 12', type: 'Corrective', technician: 'R. Sharma', date: '2026-11-29', duration: '4h 20m', cost: 1450, notes: 'Replace main bearing cartridge, re-balance rotor', status: 'In Progress' },
  { id: 'WO-2230', machineId: 'MCH-024', machineName: 'Generator Deck 4', type: 'Predictive', technician: 'A. Verma', date: '2026-11-28', duration: '2h 45m', cost: 890, notes: 'Thermal inspection of stator windings, clean air filters', status: 'Scheduled' },
  { id: 'WO-2229', machineId: 'MCH-019', machineName: 'Compressor Bay 7', type: 'Preventive', technician: 'K. Iyer', date: '2026-11-25', duration: '1h 30m', cost: 320, notes: 'Quarterly lubrication, belt tension check', status: 'Completed' },
  { id: 'WO-2228', machineId: 'MCH-020', machineName: 'Extruder Stream B', type: 'Corrective', technician: 'M. Khan', date: '2026-11-21', duration: '6h 10m', cost: 2180, notes: 'Barrel heater zone 3 replacement', status: 'Completed' },
  { id: 'WO-2227', machineId: 'MCH-004', machineName: 'Conveyor Line 1', type: 'Inspection', technician: 'S. Patil', date: '2026-11-18', duration: '45m', cost: 120, notes: 'Drivetrain vibration sweep, no anomalies', status: 'Completed' },
  { id: 'WO-2226', machineId: 'MCH-021', machineName: 'Crusher Line 1', type: 'Preventive', technician: 'D. Coster', date: '2026-11-14', duration: '3h 05m', cost: 640, notes: 'Jaw plate rotation, hydraulic top-up', status: 'Completed' },
  { id: 'WO-2225', machineId: 'MCH-010', machineName: 'Motor Assembly X', type: 'Predictive', technician: 'R. Sharma', date: '2026-11-09', duration: '1h 15m', cost: 210, notes: 'Winding resistance test — within spec', status: 'Completed' },
];

export const initialPredictions: Prediction[] = [
  {
    id: 'PR-01', machineId: 'MCH-023', machineName: 'Turbine Rig 12', failureRisk: 92, predictedFailure: 'Bearing degradation', timeHorizon: '~36 hours', confidence: 0.97,
    contributingFactors: [
      { factor: 'Vibration RMS trend', impact: 0.42 },
      { factor: 'Bearing temperature', impact: 0.31 },
      { factor: 'Acoustic emission', impact: 0.17 },
      { factor: 'Oil particle count', impact: 0.10 },
    ],
  },
  {
    id: 'PR-02', machineId: 'MCH-024', machineName: 'Generator Deck 4', failureRisk: 81, predictedFailure: 'Stator overheating', timeHorizon: '~4 days', confidence: 0.93,
    contributingFactors: [
      { factor: 'Winding temperature', impact: 0.48 },
      { factor: 'Cooling airflow drop', impact: 0.29 },
      { factor: 'Load harmonics', impact: 0.23 },
    ],
  },
  {
    id: 'PR-03', machineId: 'MCH-019', machineName: 'Compressor Bay 7', failureRisk: 54, predictedFailure: 'Valve leakage', timeHorizon: '~2 weeks', confidence: 0.88,
    contributingFactors: [
      { factor: 'Discharge temp trend', impact: 0.39 },
      { factor: 'Pressure ratio drift', impact: 0.35 },
      { factor: 'Cycle count', impact: 0.26 },
    ],
  },
  {
    id: 'PR-04', machineId: 'MCH-020', machineName: 'Extruder Stream B', failureRisk: 47, predictedFailure: 'Screw wear', timeHorizon: '~3 weeks', confidence: 0.85,
    contributingFactors: [
      { factor: 'Torque variance', impact: 0.44 },
      { factor: 'Melt pressure', impact: 0.33 },
      { factor: 'Throughput decline', impact: 0.23 },
    ],
  },
  {
    id: 'PR-05', machineId: 'MCH-021', machineName: 'Crusher Line 1', failureRisk: 38, predictedFailure: 'Hydraulic pressure loss', timeHorizon: '~5 weeks', confidence: 0.82,
    contributingFactors: [
      { factor: 'Lube pressure', impact: 0.51 },
      { factor: 'Hydraulic temp', impact: 0.27 },
      { factor: 'Seal age', impact: 0.22 },
    ],
  },
  {
    id: 'PR-06', machineId: 'MCH-022', machineName: 'Lathe Bay 7', failureRisk: 21, predictedFailure: 'Spindle runout', timeHorizon: '~2 months', confidence: 0.79,
    contributingFactors: [
      { factor: 'Spindle vibration', impact: 0.46 },
      { factor: 'Surface finish index', impact: 0.30 },
      { factor: 'Tool wear estimate', impact: 0.24 },
    ],
  },
];

/** Random-walk sensor drift applied every few seconds. */
export function driftMachine(m: Machine): Machine {
  const jitter = (v: number, amp: number, min: number, max: number) =>
    Math.min(max, Math.max(min, v + (Math.random() - 0.5) * amp));
  const pull = m.status === 'critical' ? 1.8 : m.status === 'warning' ? 0.9 : 0.25;
  return {
    ...m,
    temperature: +jitter(m.temperature, pull * 2.2, 38, 104).toFixed(1),
    vibration: +jitter(m.vibration, pull * 0.45, 0.6, 9.9).toFixed(2),
    load: Math.round(jitter(m.load, 4, 20, 98)),
    health: Math.max(5, Math.min(100, m.health + (Math.random() < 0.12 ? (Math.random() - 0.6) * 1.2 : 0))),
  };
}

export function makeLiveSeries(m: Machine, points = 40): { t: string; temp: number; vib: number }[] {
  const out: { t: string; temp: number; vib: number }[] = [];
  let temp = m.temperature;
  let vib = m.vibration;
  for (let i = points - 1; i >= 0; i--) {
    temp += (Math.random() - 0.5) * 2.4;
    vib += (Math.random() - 0.5) * 0.5;
    temp = Math.min(110, Math.max(35, temp));
    vib = Math.min(10, Math.max(0.4, vib));
    const d = new Date(Date.now() - i * 2000);
    out.push({ t: d.toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }), temp: +temp.toFixed(1), vib: +vib.toFixed(2) });
  }
  return out;
}
