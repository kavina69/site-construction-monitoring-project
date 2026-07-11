import React, { useState } from 'react';
import { MaterialInventory, ResourceGridCell } from '../types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Layers,
  ShoppingBag,
  Plus,
  RefreshCw,
  Users,
  MoveRight,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Flame,
  Wrench,
  Grid
} from 'lucide-react';

interface MaterialsViewProps {
  materials: MaterialInventory[];
  onReorderMaterial: (id: string, amount: number) => void;
  resourceGrid: ResourceGridCell[];
  onReallocateWorkers: (sourceId: string, targetId: string, count: number) => void;
}

export default function MaterialsView({
  materials,
  onReorderMaterial,
  resourceGrid,
  onReallocateWorkers
}: MaterialsViewProps) {
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialInventory | null>(materials[0] || null);
  const [reorderAmount, setReorderAmount] = useState<number>(100);

  // Workforce reallocation form state
  const [sourceZone, setSourceZone] = useState<string>('Z-C');
  const [targetZone, setTargetZone] = useState<string>('Z-A');
  const [moveCount, setMoveCount] = useState<number>(5);

  // Recharts forecasting data
  const chartData = materials.map((m) => ({
    name: m.name.split(' ')[0],
    'In Stock': m.quantity,
    'Forecasted Demand (7 Days)': m.forecastedDemand,
    Threshold: m.threshold
  }));

  const handleMoveWorkers = (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceZone === targetZone) return;
    onReallocateWorkers(sourceZone, targetZone, moveCount);
  };

  return (
    <div className="space-y-6" id="materials-panel">
      {/* Forecasting Chart & Inventory Reorder Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts forecasting line chart */}
        <div className="lg:col-span-2 bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col h-[320px]">
          <div>
            <h3 className="font-sans font-bold text-sm text-slate-100">Predictive Material Forecasting</h3>
            <p className="text-[11px] text-slate-500 font-mono">Contrasting current stock volumes vs simulated 7-day field requirements</p>
          </div>
          <div className="flex-1 min-h-0 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '11px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Line type="monotone" dataKey="In Stock" stroke="#38bdf8" strokeWidth={2.5} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Forecasted Demand (7 Days)" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="Threshold" stroke="#f59e0b" strokeWidth={1.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Reorder Wizard */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-100 border-b border-slate-700 pb-2 flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-sky-400" />
              <span>Procurement Dispatcher</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">SELECT MATERIAL</label>
                <select
                  value={selectedMaterial?.id || ''}
                  onChange={(e) => {
                    const found = materials.find((m) => m.id === e.target.value);
                    if (found) setSelectedMaterial(found);
                  }}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.quantity} {m.unit})
                    </option>
                  ))}
                </select>
              </div>

              {selectedMaterial && (
                <div className="bg-[#0F172A] p-3 rounded-lg border border-slate-700/60 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">CURRENT STATUS:</span>
                    <span className={`font-bold ${selectedMaterial.quantity < selectedMaterial.threshold ? 'text-red-400' : 'text-emerald-400'}`}>
                      {selectedMaterial.quantity < selectedMaterial.threshold ? 'DEFICIT ALERT' : 'ADEQUATE'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Threshold:</span>
                    <span className="text-slate-300">{selectedMaterial.threshold} {selectedMaterial.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Weekly Forecast Demand:</span>
                    <span className="text-rose-400">{selectedMaterial.forecastedDemand} {selectedMaterial.unit}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">REORDER VOLUME</label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={reorderAmount}
                  onChange={(e) => setReorderAmount(Math.max(10, Number(e.target.value)))}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (selectedMaterial) {
                onReorderMaterial(selectedMaterial.id, reorderAmount);
                // Update select element preview values
                const updated = materials.find((m) => m.id === selectedMaterial.id);
                if (updated) setSelectedMaterial({ ...updated, quantity: updated.quantity + reorderAmount });
              }
            }}
            className="w-full mt-4 bg-sky-500 hover:bg-sky-400 text-slate-950 font-sans font-bold text-xs py-2.5 rounded-xl text-center flex items-center justify-center space-x-2 cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Issue Expedited Purchase Order</span>
          </button>
        </div>
      </div>

      {/* Resource Allocation Grid Heatmap & Reallocator Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heatmap Layout */}
        <div className="lg:col-span-2 bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-sans font-bold text-sm text-slate-100">Live Resource Density Heatmap</h3>
            <p className="text-[11px] text-slate-500 font-mono">Visualizing worker density levels and active equipment footprint across site zones</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
            {resourceGrid.map((z) => {
              // Determine heat intensity based on workforce size
              let heatColor = 'border-slate-700 bg-[#0F172A]/45 text-slate-300';
              let fireText = 'Low Activity';
              if (z.workers > 45) {
                heatColor = 'border-rose-500/30 bg-[#0F172A] text-rose-200';
                fireText = 'CRITICAL DENSITY';
              } else if (z.workers > 25) {
                heatColor = 'border-amber-500/20 bg-[#0F172A] text-amber-200';
                fireText = 'Moderate Activity';
              }

              return (
                <div key={z.id} className={`border p-4.5 rounded-xl flex flex-col justify-between ${heatColor} transition-all`}>
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <span className="font-mono text-[9px] uppercase tracking-wider font-bold bg-[#0F172A] border border-slate-700/40 px-1.5 py-0.5 rounded text-sky-400">
                        {z.id}
                      </span>
                      <h4 className="font-sans font-bold text-xs text-slate-100 mt-1">{z.zone.split('-')[1]}</h4>
                    </div>
                    <span className="text-[9px] font-mono uppercase font-bold tracking-wider opacity-80">{fireText}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-700/40">
                    <div className="bg-[#0F172A]/80 p-2 rounded border border-slate-700/60 text-center flex flex-col items-center justify-center">
                      <Users className="w-4 h-4 text-sky-400 mb-0.5" />
                      <span className="text-xs font-black text-slate-100 font-mono">{z.workers}</span>
                      <span className="text-[8px] text-slate-500 font-mono">STAFF</span>
                    </div>

                    <div className="bg-[#0F172A]/80 p-2 rounded border border-slate-700/60 text-center flex flex-col items-center justify-center">
                      <Wrench className="w-4 h-4 text-amber-400 mb-0.5" />
                      <span className="text-xs font-black text-slate-100 font-mono">{z.machineryCount} Units</span>
                      <span className="text-[8px] text-slate-500 font-mono">MACHINES</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="font-mono text-[9px] text-slate-500 bg-[#0F172A]/30 p-2 rounded border border-slate-700/40">
            HEAT PROTOCOL: Zone B (Tower Core) is currently flagged red as framing speed requires dense steel reinforcement logistics.
          </div>
        </div>

        {/* Dynamic Workforce Transfer Reallocator */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between">
          <form onSubmit={handleMoveWorkers} className="space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-100 border-b border-slate-700 pb-2 flex items-center space-x-2">
              <Grid className="w-4 h-4 text-emerald-400" />
              <span>Tactical Labor Transfer</span>
            </h3>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">SOURCE DEPARTURE ZONE</label>
                <select
                  value={sourceZone}
                  onChange={(e) => setSourceZone(e.target.value)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                >
                  {resourceGrid.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.id} ({z.workers} workers available)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center">
                <MoveRight className="w-5 h-5 text-slate-600 rotate-90 sm:rotate-0" />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">TARGET ARIVAL ZONE</label>
                <select
                  value={targetZone}
                  onChange={(e) => setTargetZone(e.target.value)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                >
                  {resourceGrid.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.id} ({z.workers} workers)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">HEADCOUNT TO REALLOCATE</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={moveCount}
                  onChange={(e) => setMoveCount(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={sourceZone === targetZone}
              className="w-full bg-emerald-500 disabled:bg-slate-800 hover:bg-emerald-400 text-slate-950 disabled:text-slate-500 font-sans font-bold text-xs py-2.5 rounded-xl text-center flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
            >
              <span>Authorize Workforce Reallocation</span>
            </button>
          </form>

          <p className="text-[10px] text-slate-500 font-mono text-center leading-relaxed mt-4">
            *Worker moves are logged with GPS tracking timestamps and propagated directly to site supervisors.
          </p>
        </div>
      </div>

      {/* Materials Inventory Table List */}
      <div className="bg-[#1E293B] border border-slate-700 rounded-2xl p-5">
        <h3 className="font-sans font-bold text-sm text-slate-100 mb-4">Stock Ledger & Logistics Tracker</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-700 text-slate-500 uppercase font-bold text-[10px]">
                <th className="pb-3 pl-2">ID</th>
                <th className="pb-3">MATERIAL NAME</th>
                <th className="pb-3">CATEGORY</th>
                <th className="pb-3 text-right">IN STOCK</th>
                <th className="pb-3 text-right">ALLOCATED</th>
                <th className="pb-3 text-right">DEFICIT THRESHOLD</th>
                <th className="pb-3 text-right pr-2">FORECAST WEEK</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-750/65">
              {materials.map((m) => {
                const isUnderStock = m.quantity < m.threshold;
                return (
                  <tr key={m.id} className={`hover:bg-[#0F172A]/40 transition-colors ${isUnderStock ? 'bg-red-500/5' : ''}`}>
                    <td className="py-3.5 pl-2 text-slate-500 font-bold">{m.id}</td>
                    <td className="py-3.5 font-sans font-bold text-slate-200">{m.name}</td>
                    <td className="py-3.5 text-sky-400 font-semibold">{m.category}</td>
                    <td className="py-3.5 text-right font-bold text-slate-100">
                      <span className={isUnderStock ? 'text-red-400' : 'text-slate-100'}>
                        {m.quantity} {m.unit}
                      </span>
                    </td>
                    <td className="py-3.5 text-right text-slate-400">{m.allocated} {m.unit}</td>
                    <td className="py-3.5 text-right text-amber-500">{m.threshold} {m.unit}</td>
                    <td className="py-3.5 text-right font-bold text-slate-100 pr-2">
                      <span className={m.forecastedDemand > m.quantity ? 'text-rose-400 flex items-center justify-end space-x-1' : 'text-slate-400'}>
                        {m.forecastedDemand > m.quantity && <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />}
                        <span>{m.forecastedDemand} {m.unit}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
