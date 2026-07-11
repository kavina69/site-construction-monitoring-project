import React, { useState } from 'react';
import { Equipment } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Wrench,
  Battery,
  Fuel,
  UserCheck,
  Calendar,
  AlertTriangle,
  Locate,
  CheckCircle2,
  HardHat,
  Gauge
} from 'lucide-react';

interface EquipmentViewProps {
  equipmentList: Equipment[];
  onSelectEquipment: (eq: Equipment) => void;
  selectedEquipment: Equipment | null;
  onTriggerService: (id: string) => void;
}

export default function EquipmentView({
  equipmentList,
  onSelectEquipment,
  selectedEquipment,
  onTriggerService
}: EquipmentViewProps) {
  const [filterType, setFilterType] = useState<string>('All');

  const filteredEquipment = equipmentList.filter((eq) => {
    if (filterType === 'All') return true;
    return eq.type === filterType;
  });

  // Recharts utilization hours data
  const utilizationChartData = equipmentList.map((eq) => ({
    id: eq.id,
    name: eq.name.split(' ')[0],
    'Utilization %': eq.utilization,
    'Fuel Level %': eq.fuelLevel,
    Health: eq.health
  }));

  return (
    <div className="space-y-6" id="equipment-panel">
      {/* Chart & Summary Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Fleet Utilization & Status Chart */}
        <div className="lg:col-span-2 bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col h-[320px]">
          <div>
            <h3 className="font-sans font-bold text-sm text-slate-100">Fleet Efficiency & Utilization Indicators</h3>
            <p className="text-[11px] text-slate-500 font-mono">Comparing running usage load factors vs fuel level and core health index</p>
          </div>
          <div className="flex-1 min-h-0 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="id" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '11px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar dataKey="Utilization %" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Fuel Level %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Health" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet Maintenance Hub summary */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-100 border-b border-slate-700 pb-2 flex items-center space-x-2">
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>Fleet Workshop Summary</span>
            </h3>

            <div className="space-y-3">
              {equipmentList.filter(e => e.status === 'maintenance' || e.status === 'critical').map((eq) => (
                <div key={eq.id} className="bg-[#0F172A] p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-mono text-xs font-bold text-slate-200">{eq.id} // {eq.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Health: <span className="text-rose-400 font-bold">{eq.health}%</span> | Status: <span className="uppercase text-amber-400 font-bold">{eq.status}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onTriggerService(eq.id)}
                    className="bg-sky-500 text-slate-950 px-2.5 py-1 rounded font-sans text-[10px] font-bold hover:bg-sky-400 cursor-pointer transition-colors"
                  >
                    Deploy Techs
                  </button>
                </div>
              ))}
              {equipmentList.filter(e => e.status === 'maintenance' || e.status === 'critical').length === 0 && (
                <div className="text-center p-6 text-slate-500 text-xs font-mono">
                  All systems operating in active green thresholds
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#0F172A] border border-slate-700/60 p-3 rounded-xl flex items-center space-x-3 text-xs text-slate-400">
            <Gauge className="w-5 h-5 text-sky-400 flex-shrink-0" />
            <p className="font-sans">Predictive dispatch models calculate that direct maintenance reduces crane failure incidents by 84%.</p>
          </div>
        </div>
      </div>

      {/* Control Filter Bar */}
      <div className="bg-[#1E293B] border border-slate-700 p-4 rounded-xl flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center space-x-3">
          <span className="font-mono text-xs text-slate-400">FILTER BY MACHINERY:</span>
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            {['All', 'Tower Crane', 'Excavator', 'Concrete Mixer', 'Loader'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-md border transition-all cursor-pointer ${
                  filterType === type
                    ? 'bg-sky-500 border-sky-400 text-slate-950 font-bold'
                    : 'bg-[#0F172A] border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Showing {filteredEquipment.length} of {equipmentList.length} heavy machinery assets
        </span>
      </div>

      {/* Machinery Assets Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipment.map((eq) => {
          const isSelected = selectedEquipment?.id === eq.id;

          let statusBorder = 'border-slate-700';
          let statusText = 'text-emerald-400';
          if (eq.status === 'maintenance') {
            statusBorder = 'border-amber-800/60 bg-amber-950/5';
            statusText = 'text-amber-400';
          } else if (eq.status === 'critical') {
            statusBorder = 'border-rose-800/80 bg-rose-950/10 animate-pulse';
            statusText = 'text-rose-400';
          }

          return (
            <div
              key={eq.id}
              onClick={() => onSelectEquipment(eq)}
              className={`border p-5 rounded-2xl flex flex-col justify-between transition-all duration-200 hover:scale-[1.01] cursor-pointer ${
                isSelected
                  ? 'bg-slate-800/80 border-sky-500 shadow-[0_0_15px_rgba(14,165,233,0.15)] text-white'
                  : `bg-[#1E293B] ${statusBorder} text-slate-200`
              }`}
            >
              <div className="space-y-3">
                {/* ID & Locate Button */}
                <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-[10px] font-bold text-slate-400 tracking-widest">{eq.id}</span>
                    <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-semibold uppercase tracking-wider ${statusText} bg-[#0F172A]/40`}>
                      {eq.status}
                    </span>
                  </div>
                  <button
                    title="Center on Site Map"
                    className="p-1.5 rounded-lg bg-[#0F172A] border border-slate-700 hover:border-slate-600 text-sky-400 transition-colors cursor-pointer flex items-center space-x-1 font-mono text-[10px]"
                  >
                    <Locate className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Map</span>
                  </button>
                </div>

                {/* Name & Type */}
                <div className="space-y-0.5">
                  <h4 className="font-sans font-bold text-sm text-slate-100 flex items-center space-x-2">
                    <span>{eq.name}</span>
                  </h4>
                  <p className="text-[11px] font-mono text-slate-500">{eq.type}</p>
                </div>

                {/* Gauges (Health & Fuel) */}
                <div className="space-y-2.5 pt-1.5">
                  {/* Health Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Core Mechanical Health</span>
                      </span>
                      <span className="font-bold">{eq.health}%</span>
                    </div>
                    <div className="h-1.5 bg-[#0F172A] rounded-full overflow-hidden">
                      <div
                        style={{ width: `${eq.health}%` }}
                        className={`h-full rounded-full ${
                          eq.health > 75 ? 'bg-emerald-500' : eq.health > 45 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Fuel Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Fuel className="w-3.5 h-3.5" />
                        <span>Fuel Level Indicator</span>
                      </span>
                      <span className="font-bold">{eq.fuelLevel}%</span>
                    </div>
                    <div className="h-1.5 bg-[#0F172A] rounded-full overflow-hidden">
                      <div
                        style={{ width: `${eq.fuelLevel}%` }}
                        className={`h-full rounded-full ${
                          eq.fuelLevel > 50 ? 'bg-sky-500' : eq.fuelLevel > 20 ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Operator and Service Dates */}
                <div className="grid grid-cols-2 gap-2 bg-[#0F172A]/60 border border-slate-700 p-2.5 rounded-xl text-[11px] font-mono text-slate-400 mt-2">
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Operator</span>
                    <span className="text-slate-200 font-semibold truncate block">{eq.operator}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Next Service</span>
                    <span className="text-slate-200 font-semibold truncate block">{eq.nextService}</span>
                  </div>
                </div>
              </div>

              {/* Maintenance Scheduler Button */}
              {eq.status !== 'operational' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // prevent card selection trigger
                    onTriggerService(eq.id);
                  }}
                  className="w-full mt-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans font-bold text-xs py-2 rounded-xl text-center flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Execute Repair Sequence</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
