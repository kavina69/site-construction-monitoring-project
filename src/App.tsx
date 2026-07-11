import React, { useState } from 'react';
import { User, SafetyAlert, Equipment, MaterialInventory, ResourceGridCell, SiteLog, Milestone, AIInsight } from './types';
import {
  INITIAL_ALERTS,
  INITIAL_CHECKLIST,
  INITIAL_EQUIPMENT,
  INITIAL_MATERIALS,
  INITIAL_RESOURCE_GRID,
  INITIAL_LOGS,
  INITIAL_MILESTONES,
  INITIAL_INSIGHTS
} from './mockData';

// Component Imports
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import SafetyView from './components/SafetyView';
import EquipmentView from './components/EquipmentView';
import MaterialsView from './components/MaterialsView';
import ProgressView from './components/ProgressView';
import AIInsightsView from './components/AIInsightsView';
import MapComponent from './components/MapComponent';
import CameraFeeds from './components/CameraFeeds';

// Icons
import {
  LayoutDashboard,
  ShieldAlert,
  Wrench,
  ShoppingBag,
  TrendingUp,
  BrainCircuit,
  Eye,
  LogOut,
  HardHat,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core App states
  const [alerts, setAlerts] = useState<SafetyAlert[]>(INITIAL_ALERTS);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  const [materials, setMaterials] = useState<MaterialInventory[]>(INITIAL_MATERIALS);
  const [resourceGrid, setResourceGrid] = useState<ResourceGridCell[]>(INITIAL_RESOURCE_GRID);
  const [logs, setLogs] = useState<SiteLog[]>(INITIAL_LOGS);
  const [milestones, setMilestones] = useState<Milestone[]>(INITIAL_MILESTONES);
  const [insights, setInsights] = useState<AIInsight[]>(INITIAL_INSIGHTS);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(INITIAL_EQUIPMENT[0]);

  // Login handler
  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // State handlers
  const handleAddAlert = (newAlert: SafetyAlert) => {
    setAlerts([newAlert, ...alerts]);
  };

  const handleResolveAlert = (id: string) => {
    setAlerts(alerts.map(alt => alt.id === id ? { ...alt, status: 'resolved' as const } : alt));
  };

  const handleToggleCheck = (id: string) => {
    setChecklist(checklist.map(item => {
      if (item.id === id) {
        return {
          ...item,
          checked: !item.checked,
          lastCheckedBy: currentUser?.name || 'Supervisor',
          lastCheckedTime: new Date().toISOString()
        };
      }
      return item;
    }));
  };

  const handleUpdateMilestoneProgress = (id: string, progress: number) => {
    setMilestones(milestones.map(m => {
      if (m.id === id) {
        let status: 'planned' | 'in-progress' | 'completed' | 'delayed' = m.status;
        if (progress === 100) status = 'completed';
        else if (progress > 0) status = 'in-progress';
        else if (progress === 0) status = 'planned';

        return { ...m, progress, status };
      }
      return m;
    }));
  };

  const handleAddLog = (newLog: SiteLog) => {
    setLogs([newLog, ...logs]);
  };

  const handleReorderMaterial = (id: string, amount: number) => {
    setMaterials(materials.map(mat => {
      if (mat.id === id) {
        return { ...mat, quantity: mat.quantity + amount };
      }
      return mat;
    }));
  };

  const handleTriggerService = (id: string) => {
    // Set status of machinery to operational and 100% health
    setEquipmentList(equipmentList.map(eq => {
      if (eq.id === id) {
        return { ...eq, status: 'operational' as const, health: 100, fuelLevel: 100 };
      }
      return eq;
    }));
  };

  const handleReallocateWorkers = (sourceId: string, targetId: string, count: number) => {
    const sourceCell = resourceGrid.find(cell => cell.id === sourceId);
    if (!sourceCell || sourceCell.workers < count) return;

    setResourceGrid(resourceGrid.map(cell => {
      if (cell.id === sourceId) {
        return { ...cell, workers: cell.workers - count };
      }
      if (cell.id === targetId) {
        return { ...cell, workers: cell.workers + count };
      }
      return cell;
    }));
  };

  // Render Login state first
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLogin} />;
  }

  // Sidebar navigation menu items
  const NAVIGATION_ITEMS = [
    { id: 'dashboard', label: 'Command Hub', icon: LayoutDashboard },
    { id: 'site-map', label: 'Visualization', icon: Eye },
    { id: 'safety', label: 'Safety & Risk', icon: ShieldAlert },
    { id: 'equipment', label: 'Heavy Fleet', icon: Wrench },
    { id: 'materials', label: 'Supply & Labor', icon: ShoppingBag },
    { id: 'progress', label: 'Progress Gantt', icon: TrendingUp },
    { id: 'ai-insights', label: 'Gemini Brain', icon: BrainCircuit }
  ];

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col font-sans relative antialiased selection:bg-sky-500/30">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-6 bg-[#1E293B] border-b border-slate-700 z-40 relative">
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
            <HardHat className="w-5 h-5 text-slate-950" />
          </div>
          <h1 className="text-base font-extrabold tracking-tight uppercase text-white flex items-center">
            <span>SiteSense</span>
            <span className="text-sky-400 text-[10px] font-mono ml-2 border border-sky-500/30 px-1.5 py-0.5 rounded bg-sky-500/10">v4.2-PRO</span>
          </h1>
          <div className="h-6 w-px bg-slate-700 hidden sm:block"></div>
          <div className="flex flex-col hidden sm:flex">
            <span className="text-[9px] text-slate-500 uppercase font-mono font-bold leading-none">Project Focus</span>
            <span className="text-xs text-slate-300 font-mono font-medium mt-1">SkyTower Phase 2 - Structural Assembly</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2.5 bg-red-950/40 px-3 py-1.5 rounded border border-red-500/40">
            <span className="flex h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-red-400 uppercase font-mono">{alerts.filter(a => a.status !== 'resolved').length} Active Hazards</span>
          </div>
          
          <div className="flex items-center space-x-2 text-slate-400 font-mono text-xs">
            <span className="hidden md:inline text-slate-400">PM: {currentUser.name}</span>
            <div className="w-8 h-8 rounded-full bg-sky-500/20 border border-sky-400 flex items-center justify-center text-[10px] font-bold text-sky-400">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </div>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-slate-400 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Main workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Sidebar - Desktop Layout */}
        <aside className={`fixed md:sticky top-0 inset-y-0 left-0 w-64 bg-[#1E293B] border-r border-slate-700 p-4 flex flex-col justify-between transform md:transform-none transition-transform duration-300 ease-in-out z-30 md:relative ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}>
          <div className="space-y-4">
            {/* User Status Badge */}
            <div className="bg-[#0F172A] border border-slate-700 p-2.5 rounded-lg flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 font-mono text-[10px] font-black">
                {currentUser.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="min-w-0 flex-1 leading-none">
                <div className="font-sans font-bold text-xs text-slate-200 truncate">{currentUser.name}</div>
                <div className="font-mono text-[9px] text-slate-500 truncate mt-1">{currentUser.role}</div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1">
              {NAVIGATION_ITEMS.map((item) => {
                const IconComp = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left py-2 px-3 rounded-lg border font-mono text-[11px] font-bold tracking-wide flex items-center justify-between transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-sky-500 border-sky-400 text-slate-950 font-black shadow-[0_4px_12px_rgba(14,165,233,0.15)]'
                        : 'bg-transparent border-transparent text-slate-400 hover:text-white hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <IconComp className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-slate-400'}`} />
                      <span>{item.label.toUpperCase()}</span>
                    </div>
                    {isSelected && <ChevronRight className="w-3.5 h-3.5 text-slate-950 animate-pulse" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Logout session */}
          <div className="border-t border-slate-700/60 pt-3">
            <button
              onClick={handleLogout}
              className="w-full text-left py-2 px-2.5 rounded-lg text-slate-500 hover:text-red-400 font-mono text-[10px] font-bold flex items-center space-x-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>TERMINATE ACCESS</span>
            </button>
          </div>
        </aside>

        {/* Main Content Pane */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto max-w-7xl mx-auto w-full z-10 space-y-4">
        {/* Active Tab Router view */}
        {activeTab === 'dashboard' && (
          <DashboardView
            alerts={alerts}
            equipment={equipmentList}
            materials={materials}
            resourceGrid={resourceGrid}
            logs={logs}
            milestones={milestones}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'site-map' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-140px)] min-h-[560px]">
            {/* Split View Map container */}
            <div className="xl:col-span-2 h-full">
              <MapComponent
                equipmentList={equipmentList}
                selectedEquipment={selectedEquipment}
                onSelectEquipment={(eq) => setSelectedEquipment(eq)}
              />
            </div>

            {/* Split View CCTV feeds alongside */}
            <div className="h-full">
              <CameraFeeds />
            </div>
          </div>
        )}

        {activeTab === 'safety' && (
          <SafetyView
            alerts={alerts}
            onAddAlert={handleAddAlert}
            onResolveAlert={handleResolveAlert}
            checklist={checklist}
            onToggleCheck={handleToggleCheck}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'equipment' && (
          <EquipmentView
            equipmentList={equipmentList}
            selectedEquipment={selectedEquipment}
            onSelectEquipment={(eq) => {
              setSelectedEquipment(eq);
              setActiveTab('site-map'); // auto navigate to show map!
            }}
            onTriggerService={handleTriggerService}
          />
        )}

        {activeTab === 'materials' && (
          <MaterialsView
            materials={materials}
            onReorderMaterial={handleReorderMaterial}
            resourceGrid={resourceGrid}
            onReallocateWorkers={handleReallocateWorkers}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            milestones={milestones}
            onUpdateMilestoneProgress={handleUpdateMilestoneProgress}
            logs={logs}
            onAddLog={handleAddLog}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'ai-insights' && (
          <AIInsightsView
            alerts={alerts}
            equipment={equipmentList}
            materials={materials}
            logs={logs}
            milestones={milestones}
            insights={insights}
            onUpdateInsights={(newIns) => setInsights(newIns)}
          />
        )}
      </main>
      </div>

      {/* Bottom Status Bar */}
      <footer className="h-8 bg-[#0F172A] border-t border-slate-700 px-6 flex items-center justify-between relative z-40 font-mono text-[10px]">
        <div className="flex items-center space-x-4 text-slate-500 font-bold uppercase">
          <span className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>SYSTEM: NOMINAL</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 bg-sky-500 rounded-full"></span>
            <span>GEMINI LINK: ACTIVE</span>
          </span>
        </div>
        <div className="text-slate-500">
          REFRESH: 0S | SESSION: 4H 12M | BUILD: 8.44.2-PRO
        </div>
      </footer>
    </div>
  );
}
