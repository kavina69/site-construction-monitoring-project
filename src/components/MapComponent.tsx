import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Equipment } from '../types';
import { SITE_CENTER, COPTER_FLIGHT_PATH } from '../mockData';
import { Navigation, Compass, MapPin, Eye, PlaneTakeoff, Info, Power, Hammer } from 'lucide-react';

interface MapComponentProps {
  equipmentList: Equipment[];
  onSelectEquipment?: (eq: Equipment) => void;
  selectedEquipment: Equipment | null;
}

export default function MapComponent({ equipmentList, onSelectEquipment, selectedEquipment }: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const droneMarkerRef = useRef<L.Marker | null>(null);
  const dronePolylineRef = useRef<L.Polyline | null>(null);

  const [droneIndex, setDroneIndex] = useState(0);
  const [showDronePath, setShowDronePath] = useState(true);
  const [mapLayers, setMapLayers] = useState<'streets' | 'satellite'>('satellite');

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Use satellite view by default because it is highly appropriate for construction sites!
    const satelliteUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const streetsUrl = 'https://{s}.tile.openstreetmap.org/{z}/{y}/{x}.png';

    const map = L.map(mapContainerRef.current, {
      center: [SITE_CENTER.lat, SITE_CENTER.lng],
      zoom: 17,
      zoomControl: true,
      attributionControl: true
    });

    const activeTileLayer = L.tileLayer(mapLayers === 'satellite' ? satelliteUrl : streetsUrl, {
      attribution: '© Esri — ArcGIS World Imagery'
    }).addTo(map);

    mapRef.current = map;

    // Add a simple bounding site circle representing our active construction zone
    L.circle([SITE_CENTER.lat, SITE_CENTER.lng], {
      color: '#06b6d4',
      fillColor: '#06b6d4',
      fillOpacity: 0.1,
      radius: 180,
      weight: 1.5,
      dashArray: '5, 5'
    }).addTo(map);

    // Cleanup
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Handle Map layer toggling
  useEffect(() => {
    if (!mapRef.current) return;
    const satelliteUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const streetsUrl = 'https://{s}.tile.openstreetmap.org/{z}/{y}/{x}.png';

    // Remove old tiles
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        mapRef.current?.removeLayer(layer);
      }
    });

    L.tileLayer(mapLayers === 'satellite' ? satelliteUrl : streetsUrl, {
      attribution: mapLayers === 'satellite' ? '© Esri Imagery' : '© OpenStreetMap contributors'
    }).addTo(mapRef.current);
  }, [mapLayers]);

  // Create & Update Machinery Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers that might have changed
    Object.keys(markersRef.current).forEach((id) => {
      markersRef.current[id].remove();
      delete markersRef.current[id];
    });

    equipmentList.forEach((eq) => {
      // Determine marker color based on status
      let colorClass = 'bg-emerald-500 text-white';
      let pingClass = 'bg-emerald-400';
      if (eq.status === 'maintenance') {
        colorClass = 'bg-amber-500 text-slate-900';
        pingClass = 'bg-amber-400';
      } else if (eq.status === 'critical') {
        colorClass = 'bg-rose-500 text-white';
        pingClass = 'bg-rose-400';
      } else if (eq.status === 'idle') {
        colorClass = 'bg-slate-500 text-white';
        pingClass = 'bg-slate-400';
      }

      // Create beautiful custom SVG/HTML markers using L.divIcon
      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div class="relative flex items-center justify-center w-10 h-10">
            <span class="absolute inline-flex h-8 w-8 rounded-full ${pingClass} opacity-60 animate-ping"></span>
            <div class="relative w-8 h-8 rounded-full flex items-center justify-center ${colorClass} border-2 border-white shadow-lg text-[10px] font-mono font-bold">
              ${eq.type === 'Tower Crane' ? '🏗️' : eq.type === 'Excavator' ? '🚜' : eq.type === 'Concrete Mixer' ? '🚛' : '⚙️'}
            </div>
            <div class="absolute -bottom-5 bg-slate-950/90 text-white text-[8px] font-mono border border-slate-700 px-1 rounded whitespace-nowrap shadow-md">
              ${eq.id}
            </div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -10]
      });

      const marker = L.marker([eq.gps.lat, eq.gps.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(`
          <div class="font-sans text-xs p-1 text-slate-100 bg-slate-950 rounded border border-slate-800" style="min-width: 170px;">
            <div class="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-1.5">
              <span class="font-bold tracking-wider text-cyan-400">${eq.name}</span>
              <span class="px-1.5 py-0.5 rounded font-mono text-[9px] uppercase font-semibold ${
                eq.status === 'operational' ? 'bg-emerald-500/20 text-emerald-400' :
                eq.status === 'maintenance' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'
              }">${eq.status}</span>
            </div>
            <div class="space-y-1 text-[11px] font-mono text-slate-300">
              <div>⚙️ TYPE: <span class="text-slate-100">${eq.type}</span></div>
              <div>🔋 HEALTH: <span class="font-bold ${eq.health > 70 ? 'text-emerald-400' : eq.health > 40 ? 'text-amber-400' : 'text-rose-400'}">${eq.health}%</span></div>
              <div>⚡ FUEL: <span class="text-slate-100">${eq.fuelLevel}%</span></div>
              <div>👷 OPERATOR: <span class="text-slate-100">${eq.operator}</span></div>
              <div class="text-[9px] text-slate-500 pt-1 border-t border-slate-900 mt-1">GPS: ${eq.gps.lat.toFixed(5)}, ${eq.gps.lng.toFixed(5)}</div>
            </div>
          </div>
        `, {
          className: 'custom-popup-box'
        });

      // Handle marker click to update selection
      marker.on('click', () => {
        if (onSelectEquipment) {
          onSelectEquipment(eq);
        }
      });

      markersRef.current[eq.id] = marker;
    });
  }, [equipmentList]);

  // Handle Drone Path & Tracking Animation
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear previous drone assets
    if (droneMarkerRef.current) {
      droneMarkerRef.current.remove();
      droneMarkerRef.current = null;
    }
    if (dronePolylineRef.current) {
      dronePolylineRef.current.remove();
      dronePolylineRef.current = null;
    }

    if (!showDronePath) return;

    // Render drone flight path line
    const coords = COPTER_FLIGHT_PATH.map(pt => [pt.lat, pt.lng] as L.LatLngTuple);
    const polyline = L.polyline(coords, {
      color: '#06b6d4',
      weight: 2,
      opacity: 0.8,
      dashArray: '8, 8'
    }).addTo(map);

    dronePolylineRef.current = polyline;

    // Render custom drone marker (copter SVG)
    const droneIcon = L.divIcon({
      className: 'drone-leaflet-marker',
      html: `
        <div class="relative flex items-center justify-center w-12 h-12">
          <div class="absolute inset-0 bg-cyan-400/20 blur-md rounded-full animate-pulse" />
          <div class="relative w-8 h-8 rounded-full bg-slate-900 border border-cyan-400 flex items-center justify-center shadow-2xl">
            <span class="text-lg animate-spin" style="animation-duration: 0.6s;">🚁</span>
          </div>
          <div class="absolute -top-3 bg-cyan-950/90 text-cyan-400 text-[8px] font-mono border border-cyan-500 px-1 rounded whitespace-nowrap shadow">
            DRONE FEED #1
          </div>
        </div>
      `,
      iconSize: [48, 48],
      iconAnchor: [24, 24]
    });

    const activePt = COPTER_FLIGHT_PATH[droneIndex];
    const marker = L.marker([activePt.lat, activePt.lng], { icon: droneIcon }).addTo(map);
    droneMarkerRef.current = marker;

    // Animate Drone over path coordinates
    const interval = setInterval(() => {
      setDroneIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % COPTER_FLIGHT_PATH.length;
        const nextPt = COPTER_FLIGHT_PATH[nextIndex];
        if (droneMarkerRef.current) {
          droneMarkerRef.current.setLatLng([nextPt.lat, nextPt.lng]);
        }
        return nextIndex;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [showDronePath, droneIndex]);

  // Focus Map when selection changes from outside
  useEffect(() => {
    if (!mapRef.current || !selectedEquipment) return;
    const { lat, lng } = selectedEquipment.gps;
    mapRef.current.setView([lat, lng], 18, {
      animate: true,
      duration: 1
    });

    // Open popup
    const marker = markersRef.current[selectedEquipment.id];
    if (marker) {
      marker.openPopup();
    }
  }, [selectedEquipment]);

  const handleRecenter = () => {
    if (!mapRef.current) return;
    mapRef.current.setView([SITE_CENTER.lat, SITE_CENTER.lng], 17, {
      animate: true
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden relative">
      {/* Map Control Bar Overlay */}
      <div className="absolute top-4 left-4 z-[999] flex flex-wrap gap-2 pointer-events-auto">
        {/* Layer Toggle */}
        <div className="bg-slate-950/95 p-1 rounded-lg border border-slate-800 flex space-x-1 shadow-2xl">
          <button
            onClick={() => setMapLayers('satellite')}
            className={`px-3 py-1 text-[11px] font-mono font-semibold rounded-md transition-all cursor-pointer ${
              mapLayers === 'satellite' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Satellite
          </button>
          <button
            onClick={() => setMapLayers('streets')}
            className={`px-3 py-1 text-[11px] font-mono font-semibold rounded-md transition-all cursor-pointer ${
              mapLayers === 'streets' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Vector
          </button>
        </div>

        {/* Drone Overlay Toggle */}
        <button
          onClick={() => setShowDronePath(!showDronePath)}
          className={`px-3 py-1.5 text-[11px] font-mono font-semibold rounded-lg border flex items-center space-x-2 shadow-2xl cursor-pointer ${
            showDronePath
              ? 'bg-cyan-950/90 border-cyan-500 text-cyan-300'
              : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <PlaneTakeoff className="w-3.5 h-3.5" />
          <span>Drone overlay: {showDronePath ? 'ON' : 'OFF'}</span>
        </button>

        {/* Recenter Site */}
        <button
          onClick={handleRecenter}
          className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg text-slate-300 hover:text-white font-mono text-[11px] font-semibold flex items-center space-x-1.5 shadow-2xl cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '10s' }} />
          <span>Recenter Site</span>
        </button>
      </div>

      {/* Real-time Map Canvas */}
      <div className="flex-1 h-full z-10" ref={mapContainerRef} />

      {/* Map Footer Telemetry HUD */}
      <div className="bg-slate-950/90 border-t border-slate-800/80 px-4 py-2.5 z-20 flex flex-wrap justify-between items-center text-[10px] font-mono text-slate-400">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="text-slate-300 font-semibold uppercase">Map Telemetry</span>
          </div>
          <span className="text-slate-600">|</span>
          <span>Center Lat: {SITE_CENTER.lat.toFixed(5)}°N</span>
          <span>Lng: {SITE_CENTER.lng.toFixed(5)}°E</span>
        </div>
        <div className="flex items-center space-x-3 text-slate-500">
          <Info className="w-3.5 h-3.5 text-cyan-500" />
          <span>Click on equipment icons for status popups</span>
        </div>
      </div>
    </div>
  );
}
