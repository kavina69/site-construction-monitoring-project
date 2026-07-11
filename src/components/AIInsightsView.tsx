import React, { useState } from 'react';
import { SafetyAlert, Equipment, MaterialInventory, SiteLog, Milestone, AIInsight, GeneratedReport } from '../types';
import { BrainCircuit, Sparkles, RefreshCw, AlertTriangle, ShieldCheck, Printer, FileDown, CheckCircle, Flame, Calendar, Cpu, Loader2 } from 'lucide-react';

interface AIInsightsViewProps {
  alerts: SafetyAlert[];
  equipment: Equipment[];
  materials: MaterialInventory[];
  logs: SiteLog[];
  milestones: Milestone[];
  insights: AIInsight[];
  onUpdateInsights: (newInsights: AIInsight[]) => void;
}

const SIMULATED_MESSAGES = [
  'Parsing site sensor telemetry data...',
  'Analyzing active tower crane wind speed loads...',
  'Evaluating soil displacement ratios on excavation sensors...',
  'Cross-referencing material supply forecasting curves...',
  'Reviewing PPE compliance logs via CCTV visual algorithms...',
  'Formulating preventive engineering recommendations...'
];

export default function AIInsightsView({
  alerts,
  equipment,
  materials,
  logs,
  milestones,
  insights,
  onUpdateInsights
}: AIInsightsViewProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(SIMULATED_MESSAGES[0]);

  // Report Generator State
  const [reportType, setReportType] = useState<'daily' | 'weekly'>('daily');
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportResult, setReportResult] = useState<GeneratedReport | null>(null);

  // Dynamic status feedback loader
  const triggerLoaderMessage = (callback: () => void) => {
    let msgIndex = 0;
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % SIMULATED_MESSAGES.length;
      setLoadingMsg(SIMULATED_MESSAGES[msgIndex]);
    }, 1200);

    return () => {
      clearInterval(interval);
      callback();
    };
  };

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setLoadingMsg(SIMULATED_MESSAGES[0]);

    const stopMessageTimer = triggerLoaderMessage(async () => {
      try {
        const response = await fetch('/api/gemini/analyze-site', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alerts, equipment, materials, logs })
        });

        if (!response.ok) {
          throw new Error('Failed to reach AI SiteSense API');
        }

        const data = await response.json();
        // Append unique IDs to insights
        const formatted = data.map((item: any, i: number) => ({
          ...item,
          id: `INS-GEM-${Date.now()}-${i}`,
          timestamp: new Date().toISOString()
        }));

        onUpdateInsights(formatted);
      } catch (err: any) {
        console.error('Error analyzing site:', err);
      } finally {
        setAnalyzing(false);
      }
    });

    setTimeout(() => {
      stopMessageTimer();
    }, 4000);
  };

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    setLoadingMsg(SIMULATED_MESSAGES[2]);

    const stopMessageTimer = triggerLoaderMessage(async () => {
      try {
        const response = await fetch('/api/gemini/generate-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reportType, logs, milestones, alerts, equipment, materials })
        });

        if (!response.ok) {
          throw new Error('Failed to generate automated report');
        }

        const data = await response.json();
        setReportResult({
          ...data,
          id: `REP-${reportType.toUpperCase()}-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: reportType
        });
      } catch (err: any) {
        console.error('Report Error:', err);
      } finally {
        setGeneratingReport(false);
      }
    });

    setTimeout(() => {
      stopMessageTimer();
    }, 5000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="ai-insights-panel">
      {/* Header Panel */}
      <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-sans font-bold text-base text-slate-100 flex items-center space-x-2">
            <BrainCircuit className="w-5 h-5 text-sky-400" />
            <span>SiteSense Cognitive AI Monitoring Engine</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Powered by Google Gemini — real-time hazardous prediction and logistics modeling</p>
        </div>
        <button
          onClick={handleRunAnalysis}
          disabled={analyzing}
          className="bg-sky-500 disabled:bg-slate-800 hover:bg-sky-400 text-slate-950 disabled:text-slate-500 font-sans font-bold text-xs px-4 py-2 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer self-stretch md:self-auto justify-center"
        >
          {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-slate-950" />}
          <span>{analyzing ? 'AI analyzing...' : 'Run Cognitive Diagnostics'}</span>
        </button>
      </div>

      {/* Loading overlay during analysis */}
      {(analyzing || generatingReport) && (
        <div className="bg-[#0F172A] border border-sky-500/20 p-8 rounded-2xl flex flex-col items-center justify-center space-y-4 text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-sky-500/10 blur-xl animate-pulse" />
            <Cpu className="w-12 h-12 text-sky-400 animate-spin" style={{ animationDuration: '3s' }} />
          </div>
          <div className="space-y-1">
            <div className="font-mono text-sm text-sky-400 font-bold tracking-widest uppercase">COGNITIVE ENGINE ENGAGED</div>
            <p className="text-xs text-slate-400 font-mono animate-pulse">{loadingMsg}</p>
          </div>
        </div>
      )}

      {/* Content Columns: Left insights feed, Right Report Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: AI Insights list */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-sans font-bold text-sm text-slate-200 flex items-center space-x-2 px-1">
            <CheckCircle className="w-4 h-4 text-sky-400" />
            <span>Actionable Operational Recommendations</span>
          </h3>

          <div className="space-y-3.5">
            {insights.map((ins) => {
              let alertClass = 'border-slate-700 bg-[#1E293B] text-slate-300';
              let badgeColor = 'text-blue-400 bg-blue-500/10 border-blue-500/20';

              if (ins.category === 'safety') {
                alertClass = 'border-red-500/20 bg-red-500/5 text-rose-200';
                badgeColor = 'text-red-400 bg-red-500/10 border-red-500/20';
              } else if (ins.category === 'maintenance') {
                alertClass = 'border-amber-500/20 bg-amber-500/5 text-amber-200';
                badgeColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
              } else if (ins.category === 'resource') {
                alertClass = 'border-sky-500/20 bg-sky-500/5 text-sky-200';
                badgeColor = 'text-sky-400 bg-sky-500/10 border-sky-500/20';
              }

              return (
                <div key={ins.id} className={`border rounded-2xl p-5 space-y-3 transition-all duration-300 ${alertClass}`}>
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div className="flex items-center space-x-2.5">
                      <span className={`px-2.5 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider font-bold border ${badgeColor}`}>
                        {ins.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{ins.id}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
                      {new Date(ins.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-sans font-bold text-sm text-slate-100">{ins.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">{ins.description}</p>
                  </div>

                  {/* Operational directive recommendation panel */}
                  <div className="bg-[#0F172A]/80 border border-slate-700 p-3.5 rounded-xl flex items-start space-x-3 text-xs font-sans">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="font-mono text-[9px] text-emerald-400 tracking-wider font-bold uppercase block">Gemini Direct Mitigation Strategy:</span>
                      <p className="text-slate-200 font-medium leading-relaxed">{ins.recommendation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Auto Report Generation form */}
        <div className="space-y-6">
          <div className="bg-[#1E293B] border border-slate-700 p-5 rounded-2xl space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-100 border-b border-slate-700 pb-2 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-sky-400" />
              <span>Automated Report Builder</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">SELECT REPORT FREQUENCY</label>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  {(['daily', 'weekly'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setReportType(type)}
                      className={`py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${
                        reportType === type
                          ? 'bg-sky-500 border-sky-400 text-slate-950 font-bold'
                          : 'bg-[#0F172A] border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {type.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#0F172A] p-3 rounded-lg border border-slate-700/60 font-sans text-[11px] text-slate-400 leading-normal space-y-1.5">
                <span className="font-mono text-[9px] text-slate-500 font-bold block uppercase">Includes telemetry vectors:</span>
                <p>• Recent active daily site logs</p>
                <p>• Safety compliance audit checkrates</p>
                <p>• Active hazard incidents and fleet fuel indexes</p>
              </div>
            </div>

            <button
              onClick={handleGenerateReport}
              disabled={generatingReport}
              className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-sans font-bold text-xs py-2.5 rounded-xl text-center flex items-center justify-center space-x-2 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${generatingReport ? 'animate-spin' : ''}`} />
              <span>Generate Automated Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full Screen Report Display Modal style card */}
      {reportResult && (
        <div className="bg-[#1E293B] border border-slate-700 rounded-2xl p-6 space-y-4 animate-fadeIn" id="compiled-report-canvas">
          <div className="flex justify-between items-center border-b border-slate-700 pb-3 flex-wrap gap-3">
            <div className="space-y-0.5">
              <span className="font-mono text-[9px] text-sky-400 uppercase tracking-widest font-bold">SYSTEM REPORT COMPILED</span>
              <h3 className="font-sans font-black text-base text-slate-100 flex items-center space-x-2">
                <span>SiteSense {reportResult.type === 'daily' ? 'Daily' : 'Weekly'} Status Summary Report</span>
              </h3>
              <p className="text-[10px] text-slate-500 font-mono">COMPILED ON: {reportResult.date} // ID: {reportResult.id}</p>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handlePrint}
                className="bg-[#0F172A] border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white px-3.5 py-1.5 rounded-lg font-mono text-[11px] font-semibold flex items-center space-x-1.5 cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-sky-400" />
                <span>Print Report</span>
              </button>
            </div>
          </div>

          {/* Section Split View Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="bg-[#0F172A] p-4.5 rounded-xl border border-slate-700/60 space-y-1.5">
              <span className="font-mono text-[9px] text-slate-500 font-bold uppercase tracking-wider block">1. EXECUTIVE SUMMARY</span>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{reportResult.summary}</p>
            </div>

            <div className="bg-[#0F172A] p-4.5 rounded-xl border border-slate-700/60 space-y-1.5">
              <span className="font-mono text-[9px] text-red-400 font-bold uppercase tracking-wider block">2. SAFETY & HAZARD COMPLIANCE</span>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{reportResult.safetyAnalysis}</p>
            </div>

            <div className="bg-[#0F172A] p-4.5 rounded-xl border border-slate-700/60 space-y-1.5">
              <span className="font-mono text-[9px] text-amber-400 font-bold uppercase tracking-wider block">3. FLEET DEPLOYMENT & SERVICE</span>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{reportResult.equipmentUtilization}</p>
            </div>

            <div className="bg-[#0F172A] p-4.5 rounded-xl border border-slate-700/60 space-y-1.5">
              <span className="font-mono text-[9px] text-sky-400 font-bold uppercase tracking-wider block">4. SUPPLY STOCK & FORECAST OUTLOOK</span>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{reportResult.materialForecast}</p>
            </div>

            <div className="col-span-1 md:col-span-2 bg-[#0F172A] p-4.5 rounded-xl border border-slate-700/60 space-y-1.5">
              <span className="font-mono text-[9px] text-emerald-400 font-bold uppercase tracking-wider block">5. MILSTONE ACCELERATION RECOMMENDATIONS</span>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{reportResult.progressRecommendation}</p>
            </div>
          </div>

          {/* Raw beautiful report printout panel */}
          <div className="bg-[#0F172A] border border-slate-700 p-6 rounded-xl mt-4 print:border-none print:p-0">
            <span className="font-mono text-[10px] text-slate-500 font-bold uppercase tracking-widest block border-b border-slate-800 pb-2 mb-4">
              FORMAL PRINTABLE MARKDOWN FORMAT:
            </span>
            <div className="prose prose-invert max-w-none text-slate-300 text-xs font-sans leading-relaxed whitespace-pre-wrap">
              {reportResult.rawAIResult}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
