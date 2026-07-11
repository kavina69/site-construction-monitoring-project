import React, { useState } from 'react';
import { Milestone, SiteLog, User } from '../types';
import {
  Calendar,
  FileText,
  Plus,
  RefreshCw,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  CloudSun,
  UserCheck,
  CheckSquare
} from 'lucide-react';

interface ProgressViewProps {
  milestones: Milestone[];
  onUpdateMilestoneProgress: (id: string, progress: number) => void;
  logs: SiteLog[];
  onAddLog: (log: SiteLog) => void;
  currentUser: User | null;
}

export default function ProgressView({
  milestones,
  onUpdateMilestoneProgress,
  logs,
  onAddLog,
  currentUser
}: ProgressViewProps) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [logWeather, setLogWeather] = useState<'Sunny' | 'Cloudy' | 'Rainy' | 'Windy' | 'Stormy'>('Sunny');
  const [logTemp, setLogTemp] = useState<number>(31);
  const [logWind, setLogWind] = useState<number>(12);
  const [logWorkers, setLogWorkers] = useState<number>(145);
  const [logSummary, setLogSummary] = useState<string>('');

  const handleSubmitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSummary.trim()) return;

    const newLog: SiteLog = {
      id: `LOG-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      weather: logWeather,
      temperature: logTemp,
      windSpeed: logWind,
      workforceCount: logWorkers,
      activeZones: ['Zone A', 'Zone B', 'Zone C'],
      summary: logSummary,
      reportedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Lee Wei (Superintendent)'
    };

    onAddLog(newLog);
    setLogSummary('');
    setShowLogForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="progress-panel">
      {/* Column 1 & 2: Gantt Chart & Milestones */}
      <div className="lg:col-span-2 space-y-6">
        {/* Gantt Header */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl">
          <h2 className="font-sans font-bold text-base text-slate-100 flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-sky-400" />
            <span>Interactive Gantt Construction Timeline</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Planned vs Actual schedules. Adjust slide-bar indicators to update work rates.</p>
        </div>

        {/* Visual Gantt Chart Grid */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl space-y-5">
          <div className="flex justify-between items-center border-b border-slate-700 pb-2">
            <span className="font-mono text-[10px] text-slate-500 uppercase tracking-wider">PROJECT MILESTONE STAGES</span>
            <div className="flex space-x-4 font-mono text-[9px] uppercase font-bold">
              <span className="flex items-center space-x-1.5">
                <span className="w-2.5 h-1.5 bg-slate-700 rounded-sm" />
                <span className="text-slate-400">Planned Range</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="w-2.5 h-1.5 bg-sky-500 rounded-sm" />
                <span className="text-sky-400">Actual Progress</span>
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {milestones.map((m) => {
              // Custom Gantt row representation
              const plannedDays = (new Date(m.plannedEnd).getTime() - new Date(m.plannedStart).getTime()) / (1000 * 3600 * 24);
              const actualProgressWidth = `${m.progress}%`;

              return (
                <div key={m.id} className="bg-[#0F172A] p-4 rounded-xl border border-slate-700/60 space-y-2.5">
                  <div className="flex flex-wrap justify-between items-start gap-1.5">
                    <div>
                      <span className="font-mono text-[9px] uppercase bg-sky-950/40 border border-sky-800 px-1.5 py-0.5 rounded text-sky-400 font-bold mr-2">
                        {m.category}
                      </span>
                      <span className="font-sans font-bold text-xs text-slate-200">{m.name}</span>
                    </div>
                    {/* Progress slider trigger */}
                    <div className="flex items-center space-x-2.5">
                      <span className="font-mono text-[10px] text-slate-400">PROGRESS:</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={m.progress}
                        onChange={(e) => onUpdateMilestoneProgress(m.id, Number(e.target.value))}
                        className="w-16 h-1 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-sky-400"
                      />
                      <span className="font-mono text-xs font-black text-sky-400 w-8 text-right">{m.progress}%</span>
                    </div>
                  </div>

                  {/* Gantt Timeline Bar Row */}
                  <div className="space-y-1.5 pt-1 border-t border-slate-800/60">
                    {/* Planned Schedule Slot */}
                    <div className="h-3 bg-[#0F172A] rounded relative overflow-hidden flex items-center">
                      <div className="absolute left-[10%] right-[30%] h-full bg-[#1E293B] border-x border-slate-700 flex items-center justify-between px-2 font-mono text-[8px] text-slate-500">
                        <span>START: {m.plannedStart}</span>
                        <span>END: {m.plannedEnd}</span>
                      </div>
                    </div>

                    {/* Actual / Completed Progress Slot */}
                    <div className="h-4 bg-[#0F172A] rounded relative overflow-hidden flex items-center">
                      <div
                        style={{ width: actualProgressWidth }}
                        className={`h-full bg-gradient-to-r from-sky-600/60 to-sky-400 rounded-l border-r border-sky-300 relative flex items-center justify-end px-2 transition-all duration-300`}
                      >
                        {m.progress > 15 && (
                          <span className="font-mono text-[8px] font-extrabold text-slate-950 drop-shadow">
                            {m.progress}% ACTIVE
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Milestone Checklist summary */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl space-y-4">
          <h3 className="font-sans font-bold text-sm text-slate-200 border-b border-slate-700 pb-2">
            Schedule Milestones Status Tracker
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {milestones.map((m) => (
              <div key={m.id} className="bg-[#0F172A] p-3 rounded-xl border border-slate-700/60 flex items-start justify-between">
                <div className="space-y-1 leading-snug">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">{m.id}</span>
                  <div className="font-sans font-bold text-xs text-slate-300">{m.name}</div>
                  <div className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                    <CheckSquare className="w-3.5 h-3.5 text-sky-400" />
                    <span>Status: <span className="font-bold text-slate-400 uppercase">{m.status}</span></span>
                  </div>
                </div>

                <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  m.status === 'completed' ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' :
                  m.status === 'in-progress' ? 'text-sky-400 bg-sky-500/10 border border-sky-500/20' : 'text-slate-500 bg-slate-900'
                }`}>
                  {m.progress}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Column 3: Daily Site Log Terminal */}
      <div className="space-y-6">
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-100 border-b border-slate-700 pb-2 flex items-center justify-between">
              <span>Daily Site Log Terminal</span>
              <FileText className="w-4 h-4 text-emerald-400" />
            </h3>

            <button
              onClick={() => setShowLogForm(!showLogForm)}
              className="w-full bg-[#0F172A] border border-slate-700 hover:border-slate-600 py-2.5 rounded-xl font-mono text-xs font-semibold text-slate-300 flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>{showLogForm ? 'Close Entry Terminal' : 'Open Entry Terminal'}</span>
            </button>

            {showLogForm && (
              <form onSubmit={handleSubmitLog} className="bg-[#0F172A] p-4 rounded-xl border border-slate-700 space-y-4 animate-fadeIn text-xs">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">WEATHER CONDITION</label>
                  <select
                    value={logWeather}
                    onChange={(e) => setLogWeather(e.target.value as any)}
                    className="w-full bg-[#1E293B] text-slate-200 border border-slate-700 rounded p-2 text-xs font-mono focus:border-sky-500 outline-none"
                  >
                    <option value="Sunny">Sunny</option>
                    <option value="Cloudy">Cloudy</option>
                    <option value="Rainy">Rainy</option>
                    <option value="Windy">Windy</option>
                    <option value="Stormy">Stormy</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div>
                    <label className="block text-[10px] text-slate-500 uppercase mb-1">TEMP (°C)</label>
                    <input
                      type="number"
                      value={logTemp}
                      onChange={(e) => setLogTemp(Number(e.target.value))}
                      className="w-full bg-[#1E293B] text-slate-200 border border-slate-700 rounded p-1.5 text-xs focus:border-sky-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 uppercase mb-1">WIND (KM/H)</label>
                    <input
                      type="number"
                      value={logWind}
                      onChange={(e) => setLogWind(Number(e.target.value))}
                      className="w-full bg-[#1E293B] text-slate-200 border border-slate-700 rounded p-1.5 text-xs focus:border-sky-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">WORKFORCE COUNT</label>
                  <input
                    type="number"
                    value={logWorkers}
                    onChange={(e) => setLogWorkers(Number(e.target.value))}
                    className="w-full bg-[#1E293B] text-slate-200 border border-slate-700 rounded p-1.5 text-xs font-mono focus:border-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">DAILY WORK SUMMARY</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Enter completed casting volumes, site closures, or safety audits..."
                    value={logSummary}
                    onChange={(e) => setLogSummary(e.target.value)}
                    className="w-full bg-[#1E293B] text-slate-200 border border-slate-700 rounded p-2 text-xs font-sans focus:border-sky-500 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans font-extrabold py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Submit Log Entry
                </button>
              </form>
            )}

            {/* Site logs feed (Scrollable) */}
            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="bg-[#0F172A] border border-slate-700/80 p-4 rounded-xl space-y-2.5">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 flex-wrap gap-1">
                    <span className="font-mono text-xs font-bold text-sky-400">{log.date}</span>
                    <span className="font-mono text-[9px] text-slate-500">{log.id}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 bg-[#1E293B] p-1.5 rounded border border-slate-700 font-mono text-[10px] text-slate-400 text-center">
                    <div>{log.weather}</div>
                    <div className="border-x border-slate-700">{log.temperature}°C</div>
                    <div>{log.workforceCount} Pax</div>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{log.summary}</p>

                  <div className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-500 pt-1.5 border-t border-slate-800/60">
                    <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>Reported: {log.reportedBy.split(' ')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
