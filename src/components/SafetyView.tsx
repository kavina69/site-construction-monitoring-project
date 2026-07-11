import React, { useState } from 'react';
import { SafetyAlert, SafetyChecklistItem, User } from '../types';
import {
  ShieldAlert,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  UserCheck,
  HelpCircle,
  TrendingDown,
  Activity,
  User as UserIcon,
  MapPin,
  Clock,
  X
} from 'lucide-react';

interface SafetyViewProps {
  alerts: SafetyAlert[];
  onAddAlert: (alert: SafetyAlert) => void;
  onResolveAlert: (id: string) => void;
  checklist: SafetyChecklistItem[];
  onToggleCheck: (id: string) => void;
  currentUser: User | null;
}

export default function SafetyView({
  alerts,
  onAddAlert,
  onResolveAlert,
  checklist,
  onToggleCheck,
  currentUser
}: SafetyViewProps) {
  // New Alert Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newType, setNewType] = useState<'PPE Violation' | 'Hazardous Condition' | 'Unsafe Act' | 'Incident'>('PPE Violation');
  const [newSeverity, setNewSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newRecommendation, setNewRecommendation] = useState('');

  // Interactive Risk scoring inputs
  const [riskWeather, setRiskWeather] = useState<'Sunny' | 'Rainy' | 'Stormy'>('Sunny');
  const [riskLifting, setRiskLifting] = useState<boolean>(true);
  const [riskCrowding, setRiskCrowding] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [riskPpeScore, setRiskPpeScore] = useState<number>(90); // %

  // Calculate overall safety compliance score based on checked checklist items
  const checkedCount = checklist.filter((item) => item.checked).length;
  const checklistCompliance = Math.round((checkedCount / checklist.length) * 100);

  // Dynamic risk score calculation formula
  const calculateRiskScore = () => {
    let score = 25; // Base risk

    // Weather impact
    if (riskWeather === 'Rainy') score += 15;
    if (riskWeather === 'Stormy') score += 35;

    // Heavy Lifting impact
    if (riskLifting) score += 15;

    // Crowding impact
    if (riskCrowding === 'Medium') score += 10;
    if (riskCrowding === 'High') score += 20;

    // PPE impact (inverse)
    const ppeDeficit = 100 - riskPpeScore;
    score += ppeDeficit * 0.4;

    // Open alerts impact
    const activeCriticalAlerts = alerts.filter(a => a.status !== 'resolved' && a.severity === 'critical').length;
    score += activeCriticalAlerts * 8;

    return Math.min(Math.round(score), 100);
  };

  const riskScore = calculateRiskScore();
  const getRiskTier = (score: number) => {
    if (score < 40) return { label: 'LOW RISK', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', desc: 'Proceed with standard operational procedures.' };
    if (score < 70) return { label: 'ELEVATED RISK', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', desc: 'Increase field supervision and monitor wind speed indicators.' };
    return { label: 'CRITICAL RISK', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', desc: 'Immediate safety toolbox audit advised. Restrict operations in unreinforced zones.' };
  };
  const currentRiskTier = getRiskTier(riskScore);

  const handleSubmitAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim() || !newDescription.trim()) return;

    const addedAlert: SafetyAlert = {
      id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      location: newLocation,
      type: newType,
      description: newDescription,
      severity: newSeverity,
      status: 'active',
      reporter: currentUser ? `${currentUser.name} (${currentUser.role})` : 'System Supervisor',
      recommendation: newRecommendation.trim() || undefined
    };

    onAddAlert(addedAlert);

    // Reset form
    setNewLocation('');
    setNewDescription('');
    setNewRecommendation('');
    setShowAddForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="safety-panel">
      {/* Column 1 & 2: Active Alerts Feed & Report Form */}
      <div className="lg:col-span-2 space-y-6">
        {/* Alerts Control Bar */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex justify-between items-center">
          <div>
            <h2 className="font-sans font-bold text-base text-slate-100 flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <span>Real-Time Safety Incident Feed</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Active field hazard logs requiring inspector resolution</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-sans font-bold text-xs px-4 py-2 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showAddForm ? 'Cancel' : 'Report Hazard'}</span>
          </button>
        </div>

        {/* Add Hazard Form */}
        {showAddForm && (
          <form onSubmit={handleSubmitAlert} className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl space-y-4 animate-fadeIn">
            <h3 className="font-sans font-bold text-sm text-slate-200 border-b border-slate-700 pb-2">
              New Safety Hazard Report Form
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1.5 uppercase">HAZARD CATEGORY</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                >
                  <option value="PPE Violation">PPE Violation</option>
                  <option value="Hazardous Condition">Hazardous Condition</option>
                  <option value="Unsafe Act">Unsafe Act</option>
                  <option value="Incident">Incident</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1.5 uppercase">SEVERITY LEVEL</label>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as any)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-mono focus:border-sky-500 outline-none"
                >
                  <option value="low">Low Severity</option>
                  <option value="medium">Medium Severity</option>
                  <option value="high">High Severity</option>
                  <option value="critical">Critical Severity</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono text-slate-400 mb-1.5 uppercase">EXACT LOCATION ON SITE</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zone A - Excavation Pit, North Wall"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-sans focus:border-sky-500 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono text-slate-400 mb-1.5 uppercase">HAZARD DESCRIPTION</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Provide precise visual details of the safety infraction or site hazard..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-sans focus:border-sky-500 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono text-slate-400 mb-1.5 uppercase">CORRECTIVE RECOMMENDATION (OPTIONAL)</label>
                <input
                  type="text"
                  placeholder="e.g. Stop crane lifts until helmet is worn."
                  value={newRecommendation}
                  onChange={(e) => setNewRecommendation(e.target.value)}
                  className="w-full bg-[#0F172A] text-slate-100 border border-slate-700 rounded-lg p-2 text-xs font-sans focus:border-sky-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Submit Report to Live Feed
            </button>
          </form>
        )}

        {/* Live Alerts Stream */}
        <div className="space-y-3.5">
          {alerts.map((alt) => {
            let severityColor = 'text-blue-400 border-blue-500/20 bg-blue-500/5';
            if (alt.severity === 'medium') severityColor = 'text-amber-400 border-amber-500/20 bg-amber-500/5';
            if (alt.severity === 'high') severityColor = 'text-orange-400 border-orange-500/20 bg-orange-500/5';
            if (alt.severity === 'critical') severityColor = 'text-red-400 border-red-500/30 bg-red-500/10 animate-pulse';

            const isResolved = alt.status === 'resolved';

            return (
              <div
                key={alt.id}
                className={`border rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between ${
                  isResolved
                    ? 'bg-[#1E293B]/40 border-slate-800/60 opacity-65'
                    : 'bg-[#1E293B] border-slate-700 hover:border-slate-600 shadow-md'
                }`}
              >
                <div className="flex justify-between items-start flex-wrap gap-2 mb-3">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-wider ${severityColor}`}>
                      {alt.severity} Severity
                    </span>
                    <span className="text-slate-400 font-mono text-[10px] tracking-wider">{alt.id}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider font-semibold border ${
                      alt.status === 'active' ? 'text-red-400 border-red-500/20 bg-red-500/5' :
                      alt.status === 'under-investigation' ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' :
                      'text-emerald-400 border-emerald-500/20 bg-emerald-500/5'
                    }`}>
                      {alt.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <h4 className="font-sans font-bold text-sm text-slate-100 flex items-center space-x-1.5">
                    <span className="text-sky-400">[{alt.type}]</span>
                    <span>{alt.location}</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{alt.description}</p>

                  {alt.recommendation && (
                    <div className="bg-[#0F172A] p-3 rounded-lg border border-slate-700/60 mt-2 text-xs flex items-start space-x-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-mono text-[10px] font-bold text-slate-400 uppercase block tracking-widest">Supervisor Directive:</span>
                        <span className="text-slate-300 font-sans font-medium">{alt.recommendation}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card footer details & actions */}
                <div className="flex justify-between items-center border-t border-slate-700/80 pt-3 flex-wrap gap-2 text-[11px] font-mono text-slate-500">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>By: {alt.reporter.split('(')[0]}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(alt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                  </div>

                  {!isResolved && (
                    <button
                      onClick={() => onResolveAlert(alt.id)}
                      className="bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border border-emerald-500/30 font-sans font-bold text-[11px] px-3 py-1 rounded transition-all cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Column 3: Safety Checklist & Real-Time Risk Gauge */}
      <div className="space-y-6">
        {/* Safety Risk Scoring Gauge Card */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-3.5">
            <h3 className="font-sans font-bold text-sm text-slate-100 flex items-center space-x-2 border-b border-slate-700 pb-2">
              <Activity className="w-4 h-4 text-sky-400" />
              <span>Predictive Risk Scoring</span>
            </h3>

            {/* Simulated interactive inputs that affect safety score */}
            <div className="space-y-3 bg-[#0F172A] p-4 rounded-xl border border-slate-700/60 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Weather Factor</label>
                <div className="grid grid-cols-3 gap-1.5 font-mono">
                  {(['Sunny', 'Rainy', 'Stormy'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setRiskWeather(w)}
                      className={`py-1 text-[10px] rounded border transition-all cursor-pointer ${
                        riskWeather === w
                          ? 'bg-sky-500 border-sky-400 text-slate-950 font-bold'
                          : 'bg-[#1E293B] border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-500 uppercase">Heavy Crane Lifts Active</span>
                <input
                  type="checkbox"
                  checked={riskLifting}
                  onChange={(e) => setRiskLifting(e.target.checked)}
                  className="w-4 h-4 bg-[#1E293B] border-slate-700 accent-sky-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Worker Crowding</label>
                <div className="grid grid-cols-3 gap-1.5 font-mono">
                  {(['Low', 'Medium', 'High'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setRiskCrowding(c)}
                      className={`py-1 text-[10px] rounded border transition-all cursor-pointer ${
                        riskCrowding === c
                          ? 'bg-sky-500 border-sky-400 text-slate-950 font-bold'
                          : 'bg-[#1E293B] border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-[10px] text-slate-500 uppercase">PPE Compliance Rate</span>
                  <span className="font-mono text-slate-300 font-bold">{riskPpeScore}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="5"
                  value={riskPpeScore}
                  onChange={(e) => setRiskPpeScore(Number(e.target.value))}
                  className="w-full h-1 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>
            </div>

            {/* Risk Gauge Readout */}
            <div className="text-center bg-[#0F172A]/40 p-4 rounded-xl border border-slate-700/40 flex flex-col items-center justify-center space-y-2">
              <div className="relative flex items-center justify-center w-28 h-28">
                {/* Visual Circle Gauge */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={riskScore < 40 ? '#10b981' : riskScore < 70 ? '#f59e0b' : '#ef4444'}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * riskScore) / 100}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-3xl font-black text-slate-100">{riskScore}</div>
                  <div className="text-[9px] font-mono text-slate-500 uppercase font-semibold">RISK LEVEL</div>
                </div>
              </div>

              <div className={`text-xs font-mono font-black border px-3 py-1 rounded-md tracking-wider ${currentRiskTier.color}`}>
                {currentRiskTier.label}
              </div>
              <p className="text-[11px] text-slate-400 font-sans max-w-xs">{currentRiskTier.desc}</p>
            </div>
          </div>
        </div>

        {/* Supervisor Safety Compliance Checklist */}
        <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-700 pb-2">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-100 flex items-center space-x-1.5">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>Field Inspector Audit</span>
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Checked items represent site compliance</p>
            </div>
            <span className="font-mono text-xs text-slate-100 bg-[#0F172A] px-2 py-1 rounded border border-slate-700 font-bold text-emerald-400">
              {checklistCompliance}%
            </span>
          </div>

          <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
            {checklist.map((item) => (
              <div
                key={item.id}
                onClick={() => onToggleCheck(item.id)}
                className={`p-3 rounded-xl border flex items-start space-x-3 transition-all duration-200 cursor-pointer ${
                  item.checked
                    ? 'bg-emerald-950/25 border-emerald-800/40 text-slate-200'
                    : 'bg-[#0F172A] border-slate-700 hover:bg-slate-800 text-slate-400'
                }`}
              >
                <div className="mt-0.5">
                  <CheckCircle2 className={`w-4 h-4 flex-shrink-0 transition-colors ${item.checked ? 'text-emerald-400 fill-emerald-500/10' : 'text-slate-700'}`} />
                </div>
                <div className="space-y-0.5 flex-1 leading-snug">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-sky-400">
                      {item.category}
                    </span>
                    {item.lastCheckedBy && (
                      <span className="font-mono text-[8px] text-slate-500">
                        By {item.lastCheckedBy.split(' ')[0]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-sans font-medium">{item.task}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
