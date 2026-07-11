import React from 'react';
import {
  SafetyAlert,
  Equipment,
  MaterialInventory,
  ResourceGridCell,
  SiteLog,
  Milestone
} from '../types';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  ShieldAlert,
  HardHat,
  Truck,
  Layers,
  Wrench,
  TrendingUp,
  AlertTriangle,
  Calendar,
  CloudSun
} from 'lucide-react';

interface DashboardViewProps {
  alerts: SafetyAlert[];
  equipment: Equipment[];
  materials: MaterialInventory[];
  resourceGrid: ResourceGridCell[];
  logs: SiteLog[];
  milestones: Milestone[];
  setActiveTab: (tab: string) => void;
}

export default function DashboardView({
  alerts,
  equipment,
  materials,
  resourceGrid,
  logs,
  milestones,
  setActiveTab
}: DashboardViewProps) {
  // 1. Calculations for KPIs
  const totalCompletedMilestones = milestones.filter((m) => m.status === 'completed').length;
  const projectCompletion = Math.round(
    milestones.reduce((acc, m) => acc + m.progress, 0) / milestones.length
  );

  const activeAlertsCount = alerts.filter((a) => a.status !== 'resolved').length;
  const criticalAlertsCount = alerts.filter((a) => a.status !== 'resolved' && a.severity === 'critical').length;

  const operationalEquipCount = equipment.filter((e) => e.status === 'operational').length;
  const fleetTotal = equipment.length;
  const avgFleetHealth = Math.round(
    equipment.reduce((acc, e) => acc + e.health, 0) / fleetTotal
  );

  const materialsBelowThresholdCount = materials.filter((m) => m.quantity < m.threshold).length;

  const totalOnSiteWorkers = resourceGrid.reduce((acc, cell) => acc + cell.workers, 0);

  const currentLog = logs[0] || { weather: 'Sunny', temperature: 31, windSpeed: 12 };

  // 2. Data formatting for Recharts
  // Chart A: Materials Inventory status (Current vs Threshold)
  const materialChartData = materials.map((m) => ({
    name: m.name.split(' ')[0], // short name
    Stock: m.quantity,
    Threshold: m.threshold,
    Allocated: m.allocated
  }));

  // Chart B: Equipment Status Pie Chart
  const statusCounts = equipment.reduce(
    (acc, eq) => {
      acc[eq.status] = (acc[eq.status] || 0) + 1;
      return acc;
    },
    { operational: 0, idle: 0, maintenance: 0, critical: 0 } as Record<string, number>
  );

  const equipmentPieData = [
    { name: 'Operational', value: statusCounts.operational, color: '#10b981' },
    { name: 'Idle', value: statusCounts.idle, color: '#64748b' },
    { name: 'Maintenance', value: statusCounts.maintenance, color: '#f59e0b' },
    { name: 'Critical', value: statusCounts.critical, color: '#ef4444' }
  ].filter((item) => item.value > 0);

  // Chart C: Zone Workforce Activity (Area Chart)
  const zoneChartData = resourceGrid.map((z) => ({
    zone: z.id,
    Workers: z.workers,
    Machinery: z.machineryCount * 10 // scale for visual parity
  }));

  return (
    <div className="space-y-6" id="dashboard-tab-view">
      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Metric 1: Project Progress */}
        <div className="bg-[#1E293B] border border-slate-700 p-4.5 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 font-mono text-[10px] uppercase tracking-widest font-bold">PROJECT COMPLETION</span>
            <div className="text-2xl font-bold tracking-tight text-white">{projectCompletion}%</div>
            <div className="text-[10px] text-slate-500 font-mono flex items-center space-x-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>{totalCompletedMilestones} of {milestones.length} Milestones</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-lg bg-sky-950/40 border border-sky-800 flex items-center justify-center text-sky-400">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Active Alerts */}
        <div
          onClick={() => setActiveTab('safety')}
          className="bg-[#1E293B] border border-slate-700 p-4.5 rounded-xl flex items-center justify-between cursor-pointer hover:border-red-500/40 transition-colors"
        >
          <div className="space-y-1">
            <span className="text-slate-400 font-mono text-[10px] uppercase tracking-widest font-bold">SAFETY HAZARDS</span>
            <div className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
              <span>{activeAlertsCount}</span>
              {criticalAlertsCount > 0 && (
                <span className="text-xs bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded border border-red-500/30 animate-pulse">
                  {criticalAlertsCount} CRIT
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              {activeAlertsCount === 0 ? 'All zones clean' : `${activeAlertsCount} open incidents`}
            </div>
          </div>
          <div className={`w-12 h-12 rounded-lg border flex items-center justify-center ${
            activeAlertsCount > 0 ? 'bg-red-950/40 border-red-800 text-red-400 animate-pulse' : 'bg-[#0F172A] border-slate-700 text-slate-400'
          }`}>
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3: Equipment Status */}
        <div
          onClick={() => setActiveTab('equipment')}
          className="bg-[#1E293B] border border-slate-700 p-4.5 rounded-xl flex items-center justify-between cursor-pointer hover:border-amber-500/40 transition-colors"
        >
          <div className="space-y-1">
            <span className="text-slate-400 font-mono text-[10px] uppercase tracking-widest font-bold">ACTIVE FLT DEPLOY</span>
            <div className="text-2xl font-bold tracking-tight text-white">
              {operationalEquipCount}/{fleetTotal}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Fleet Health: <span className="font-semibold text-emerald-400">{avgFleetHealth}%</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#0F172A] border border-slate-700 flex items-center justify-center text-amber-500">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: Workforce count */}
        <div className="bg-[#1E293B] border border-slate-700 p-4.5 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 font-mono text-[10px] uppercase tracking-widest font-bold">TOTAL WORKFORCE</span>
            <div className="text-2xl font-bold tracking-tight text-white">{totalOnSiteWorkers} Pax</div>
            <div className="text-[10px] text-slate-500 font-mono">
              Allocated across {resourceGrid.length} Zones
            </div>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#0F172A] border border-slate-700 flex items-center justify-center text-emerald-400">
            <HardHat className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 5: Material Stock Alerts */}
        <div
          onClick={() => setActiveTab('materials')}
          className="bg-[#1E293B] border border-slate-700 p-4.5 rounded-xl flex items-center justify-between cursor-pointer hover:border-amber-500/40 transition-colors"
        >
          <div className="space-y-1">
            <span className="text-slate-400 font-mono text-[10px] uppercase tracking-widest font-bold">SUPPLY RISK STATUS</span>
            <div className="text-2xl font-bold tracking-tight text-white">
              {materialsBelowThresholdCount} Deficit
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              {materialsBelowThresholdCount === 0 ? 'Inventory adequate' : 'Reorder triggered'}
            </div>
          </div>
          <div className={`w-12 h-12 rounded-lg border flex items-center justify-center ${
            materialsBelowThresholdCount > 0 ? 'bg-amber-950/40 border-amber-800 text-amber-400' : 'bg-[#0F172A] border-slate-700 text-slate-400'
          }`}>
            <Wrench className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Charts Grid Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Workforce Density across Zones (Wide) */}
        <div className="lg:col-span-2 bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-200">Zone-by-Zone Resource Allocations</h3>
              <p className="text-[11px] text-slate-500 font-mono">Tracking workers vs active equipment load factors (x10)</p>
            </div>
            <span className="text-[10px] font-mono bg-[#0F172A] border border-slate-700 px-2.5 py-1 text-emerald-400 rounded">
              Total Workers: {totalOnSiteWorkers}
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={zoneChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorWorkers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorMachinery" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="zone" stroke="#64748b" fontSize={10} fontStyle="italic" />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '11px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Area type="monotone" dataKey="Workers" stroke="#10b981" fillOpacity={1} fill="url(#colorWorkers)" strokeWidth={2} />
                <Area type="monotone" dataKey="Machinery" name="Machinery Load (scaled)" stroke="#38bdf8" fillOpacity={1} fill="url(#colorMachinery)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Equipment Status Breakdown (Pie Chart) */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col h-[320px]">
          <h3 className="font-sans font-bold text-sm text-slate-200 mb-1">Equipment Deployment Matrix</h3>
          <p className="text-[11px] text-slate-500 font-mono mb-4">Proportionate breakdown of fleet readiness</p>

          <div className="flex-1 flex items-center justify-center relative min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={equipmentPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {equipmentPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Core Label */}
            <div className="absolute text-center">
              <div className="text-2xl font-black text-white">{fleetTotal}</div>
              <div className="text-[10px] font-mono text-slate-500">FLEET TOTAL</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {equipmentPieData.map((item, i) => (
              <div key={i} className="flex items-center space-x-2 bg-[#0F172A] p-1.5 rounded border border-slate-700/60">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="font-mono text-[9px] text-slate-400 truncate uppercase">{item.name}</span>
                <span className="font-mono text-[10px] text-white font-bold ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Materials and Site Weather sub-panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Materials Deficit Analysis Bar Chart */}
        <div className="lg:col-span-2 bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-200">Supply Level vs Reorder Thresholds</h3>
              <p className="text-[11px] text-slate-500 font-mono">Stock level falling below threshold implies reorder triggers</p>
            </div>
            {materialsBelowThresholdCount > 0 && (
              <span className="bg-amber-950/60 border border-amber-800 text-amber-400 font-mono text-[10px] px-2.5 py-1 rounded flex items-center space-x-1 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{materialsBelowThresholdCount} Deficits Flagged</span>
              </span>
            )}
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={materialChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '11px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar dataKey="Stock" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Threshold" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Weather & Safety Hazard Quick Readout */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between h-[300px]">
          <div className="space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-200 border-b border-slate-700 pb-2 flex items-center justify-between">
              <span>On-Site Environmental</span>
              <CloudSun className="w-4 h-4 text-sky-400" />
            </h3>

            <div className="flex items-center justify-between bg-[#0F172A] p-3 rounded-xl border border-slate-700/60">
              <div className="space-y-1">
                <div className="text-2xl font-black text-white">{currentLog.temperature}°C</div>
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">CURRENT WEATHER</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-xs font-semibold text-sky-400">{currentLog.weather}</div>
                <div className="text-[9px] text-slate-400 font-mono mt-0.5">Wind: {currentLog.windSpeed} km/h</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] text-slate-400">SAFETY SUPERVISOR COMPLIANCE:</div>
              <div className="relative pt-1">
                <div className="overflow-hidden h-2 text-xs flex rounded bg-slate-800">
                  <div style={{ width: '82%' }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-sky-500 to-emerald-500 rounded"></div>
                </div>
                <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mt-1">
                  <span>82% Safe Rating</span>
                  <span className="text-emerald-400">Green Tier</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0F172A] border border-slate-700/60 p-3.5 rounded-xl space-y-1.5 mt-2">
            <div className="flex items-center space-x-2 text-rose-400 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4" />
              <span>Safety Incidents (Current Shift)</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              {alerts.filter(a => a.status === 'active').length} unresolved safety tickets require safety lead mitigation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
