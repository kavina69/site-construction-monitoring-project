import React, { useState, useEffect } from 'react';
import { Camera, RefreshCw, Radio, AlertTriangle, Play, ShieldAlert, Monitor } from 'lucide-react';

interface CCTVChannel {
  id: string;
  name: string;
  zone: string;
  fps: number;
  noiseLevel: 'clean' | 'low' | 'moderate' | 'high';
  alertActive: boolean;
  alertMsg?: string;
  simulatedBgColor: string;
}

const CHANNELS: CCTVChannel[] = [
  { id: 'CAM-01', name: 'Tower Crane Main Cab', zone: 'Zone B - Tower Crane Base', fps: 30, noiseLevel: 'low', alertActive: true, alertMsg: 'PPE Violation Nearby', simulatedBgColor: 'bg-slate-900' },
  { id: 'CAM-02', name: 'East Excavation Pit Retainer', zone: 'Zone A - Excavation Trench', fps: 24, noiseLevel: 'moderate', alertActive: true, alertMsg: 'Slight Disruption Triggered', simulatedBgColor: 'bg-zinc-900' },
  { id: 'CAM-03', name: 'Steel Yard Unloading Bay', zone: 'Zone D - Materials', fps: 30, noiseLevel: 'clean', alertActive: false, simulatedBgColor: 'bg-blue-950/40' },
  { id: 'CAM-04', name: 'Level 12 Core Wall Slab', zone: 'Zone C - Level 12 Framing', fps: 25, noiseLevel: 'low', alertActive: false, simulatedBgColor: 'bg-stone-900' },
];

export default function CameraFeeds() {
  const [selectedCam, setSelectedCam] = useState<CCTVChannel>(CHANNELS[0]);
  const [timestamp, setTimestamp] = useState<string>(new Date().toISOString());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [staticGlitch, setStaticGlitch] = useState(false);

  // Update CCTV Timestamp
  useEffect(() => {
    const timer = setInterval(() => {
      setTimestamp(new Date().toISOString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Trigger random static glitch to simulate real camera feed noise
  useEffect(() => {
    const glitchTimer = setInterval(() => {
      setStaticGlitch(true);
      setTimeout(() => setStaticGlitch(false), 200);
    }, 4500);
    return () => clearInterval(glitchTimer);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 bg-[#1E293B] p-5 rounded-2xl border border-slate-700 shadow-2xl" id="cctv-dashboard">
      {/* CCTV Viewport (Large) */}
      <div className="lg:col-span-3 flex flex-col space-y-3">
        <div className="flex justify-between items-center bg-[#0F172A] p-3 rounded-lg border border-slate-700/60">
          <div className="flex items-center space-x-3">
            <Radio className="w-5 h-5 text-red-500 animate-pulse" />
            <span className="font-mono text-sm font-semibold tracking-wider text-slate-100">
              CHANNEL: {selectedCam.id} // {selectedCam.name.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-xs font-mono text-slate-400 bg-[#0F172A] px-2 py-1 rounded border border-slate-700/40">
              Zone: {selectedCam.zone}
            </span>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Refresh Feeds"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Live Video Canvas Area */}
        <div className={`relative aspect-video rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center ${selectedCam.simulatedBgColor} transition-all duration-300`}>
          {/* Grid Layout Line Backdrop to look like high-tech telemetry */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

          {/* Simulated CCTV Scanline Animation */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-sky-500/5 to-transparent h-full w-full pointer-events-none animate-scanline" />

          {/* Static/Noise Glitch Overlay */}
          {(staticGlitch || isRefreshing) && (
            <div className="absolute inset-0 bg-[#0F172A] opacity-90 z-20 flex items-center justify-center pointer-events-none">
              <div className="text-slate-500 font-mono text-xs text-center">
                <div className="text-sm font-bold tracking-widest text-slate-400 animate-pulse">CONNECTING SECURE STREAM...</div>
                <div>RECEIVING PACKETS // NOISE LEVEL: {selectedCam.noiseLevel.toUpperCase()}</div>
              </div>
            </div>
          )}

          {/* Telemetry HUD overlays */}
          <div className="absolute top-4 left-4 z-10 bg-[#0F172A]/80 px-3 py-1.5 rounded-md border border-slate-700 font-mono text-xs text-emerald-400 flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>LIVE</span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-200">{selectedCam.fps} FPS</span>
          </div>

          <div className="absolute top-4 right-4 z-10 bg-[#0F172A]/80 px-3 py-1.5 rounded-md border border-slate-700 font-mono text-xs text-slate-300">
            {timestamp}
          </div>

          {/* Custom vector CCTV visualization instead of external broken image links */}
          <div className="flex flex-col items-center justify-center space-y-4 p-8 z-0">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-sky-500/10 blur-xl animate-pulse" />
              <Monitor className="w-24 h-24 text-slate-700/80" />
              <Camera className="w-10 h-10 text-sky-400 absolute top-7 left-7 animate-bounce" />
            </div>
            <div className="text-center">
              <div className="font-mono text-slate-300 text-sm tracking-widest font-semibold">{selectedCam.name}</div>
              <div className="font-mono text-xs text-slate-500 mt-1">RESOLUTION: 1080p // STREAM_ID: {selectedCam.id}-8C2EE</div>
            </div>
          </div>

          {/* Active safety alert hazard flashing banner */}
          {selectedCam.alertActive && (
            <div className="absolute bottom-4 left-4 right-4 z-10 bg-red-950/95 border border-red-850 p-3 rounded-lg flex items-center justify-between animate-pulse">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <div>
                  <div className="font-mono text-xs text-red-200 font-bold tracking-wider">CRITICAL FEED INSIGHT</div>
                  <div className="text-xs text-red-100 font-sans">{selectedCam.alertMsg}</div>
                </div>
              </div>
              <div className="bg-red-900 text-white px-2.5 py-1 rounded font-mono text-[10px] font-bold tracking-wider uppercase">
                ALARM ACTIVE
              </div>
            </div>
          )}

          {/* Simulated Compass Hud & Zoom factor */}
          <div className="absolute bottom-4 right-4 z-10 hidden sm:flex space-x-2 font-mono text-[10px] text-slate-400 bg-[#0F172A]/60 p-2 rounded border border-slate-700">
            <div>CAM_DIR: 145.2° SSE</div>
            <div>|</div>
            <div>ZOOM: 1.8x</div>
          </div>
        </div>
      </div>

      {/* Camera Selection List & Controls */}
      <div className="flex flex-col space-y-4">
        <h3 className="font-mono text-xs font-bold tracking-widest text-slate-400 uppercase border-b border-slate-700 pb-2">
          CAMERA FEEDS SELECTOR
        </h3>

        <div className="flex-1 overflow-y-auto space-y-2 max-h-[400px] pr-1">
          {CHANNELS.map((cam) => {
            const isSelected = selectedCam.id === cam.id;
            return (
              <button
                key={cam.id}
                onClick={() => setSelectedCam(cam)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex items-start justify-between ${
                  isSelected
                    ? 'bg-slate-800 border-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.15)] text-white'
                    : 'bg-[#0F172A] hover:bg-slate-900 border-slate-700 text-slate-300'
                }`}
                id={`btn-${cam.id}`}
              >
                <div className="space-y-1">
                  <div className="font-mono text-[10px] font-bold tracking-widest text-sky-400 uppercase">
                    {cam.id}
                  </div>
                  <div className="font-sans font-semibold text-xs leading-snug">
                    {cam.name}
                  </div>
                  <div className="font-mono text-[10px] text-slate-500">
                    {cam.zone}
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-2">
                  {cam.alertActive ? (
                    <span className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-mono text-[9px] font-bold border border-red-500/30 flex items-center space-x-1">
                      <ShieldAlert className="w-3 h-3" />
                      <span>WARN</span>
                    </span>
                  ) : (
                    <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono text-[9px] border border-emerald-500/20">
                      OK
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-slate-500">
                    {cam.fps} FPS
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Diagnostics Panel */}
        <div className="bg-[#0F172A] p-3.5 rounded-xl border border-slate-700/80 space-y-2.5">
          <div className="font-mono text-[10px] text-slate-400 tracking-wider">TELEMETRY DIAGNOSTICS:</div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="bg-[#1E293B] p-1.5 rounded border border-slate-700/40">
              <div className="text-slate-500">DATA DELAY</div>
              <div className="text-emerald-400 font-bold">12ms</div>
            </div>
            <div className="bg-[#1E293B] p-1.5 rounded border border-slate-700/40">
              <div className="text-slate-500">DRONE LINK</div>
              <div className="text-emerald-400 font-bold">ACTIVE</div>
            </div>
            <div className="bg-[#1E293B] p-1.5 rounded border border-slate-700/40 col-span-2">
              <div className="text-slate-500">ENCRYPTION PROTOCOL</div>
              <div className="text-slate-300 font-bold text-[9px]">AES-256 COGNITIVE SECURE</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
