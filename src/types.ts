export interface User {
  username: string;
  role: 'Project Manager' | 'Safety Inspector' | 'Site Engineer' | 'Supervisor';
  name: string;
}

export interface SafetyAlert {
  id: string;
  timestamp: string;
  location: string;
  type: 'PPE Violation' | 'Hazardous Condition' | 'Unsafe Act' | 'Incident';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'under-investigation' | 'resolved';
  reporter: string;
  recommendation?: string;
}

export interface SafetyChecklistItem {
  id: string;
  category: 'PPE' | 'Scaffolding' | 'Electrical' | 'Machinery' | 'Fire Safety' | 'First Aid';
  task: string;
  checked: boolean;
  lastCheckedBy?: string;
  lastCheckedTime?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: 'Excavator' | 'Tower Crane' | 'Concrete Mixer' | 'Loader' | 'Forklift' | 'Bulldozer';
  status: 'operational' | 'idle' | 'maintenance' | 'critical';
  health: number; // 0-100
  gps: { lat: number; lng: number };
  utilization: number; // % of daily use
  operator: string;
  nextService: string;
  fuelLevel: number; // %
}

export interface MaterialInventory {
  id: string;
  name: string;
  category: 'Structural' | 'Finishing' | 'Aggregates' | 'Electrical' | 'Plumbing';
  quantity: number;
  unit: string;
  threshold: number; // alert if quantity falls below threshold
  allocated: number;
  forecastedDemand: number; // for next 7 days
}

export interface ResourceGridCell {
  id: string;
  zone: string;
  workers: number;
  machineryCount: number;
  activityLevel: 'low' | 'medium' | 'high';
}

export interface SiteLog {
  id: string;
  date: string;
  weather: 'Sunny' | 'Cloudy' | 'Rainy' | 'Windy' | 'Stormy';
  temperature: number; // in Celsius
  windSpeed: number; // km/h
  workforceCount: number;
  activeZones: string[];
  summary: string;
  reportedBy: string;
}

export interface Milestone {
  id: string;
  name: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  progress: number; // 0-100
  status: 'planned' | 'in-progress' | 'completed' | 'delayed';
  category: 'Foundation' | 'Structural' | 'Exterior' | 'Interior' | 'HVAC' | 'Electrical';
}

export interface AIInsight {
  id: string;
  category: 'safety' | 'efficiency' | 'resource' | 'maintenance';
  severity: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  recommendation: string;
  timestamp: string;
}

export interface GeneratedReport {
  id: string;
  date: string;
  type: 'daily' | 'weekly';
  summary: string;
  safetyAnalysis: string;
  equipmentUtilization: string;
  materialForecast: string;
  progressRecommendation: string;
  rawAIResult: string;
}
