import {
  SafetyAlert,
  SafetyChecklistItem,
  Equipment,
  MaterialInventory,
  ResourceGridCell,
  SiteLog,
  Milestone,
  AIInsight
} from './types';

// Let's set the center of our construction site around Marina Bay waterfront, Singapore
// It provides a gorgeous water/land visual reference for Leaflet mapping!
export const SITE_CENTER = { lat: 1.2825, lng: 103.8615 };

export const INITIAL_ALERTS: SafetyAlert[] = [
  {
    id: 'ALT-001',
    timestamp: '2026-07-10T08:30:00Z',
    location: 'Zone B - Tower Crane Base',
    type: 'PPE Violation',
    description: 'Subcontractor crew spotted working without safety helmets and high-visibility vests near the swing radius.',
    severity: 'high',
    status: 'active',
    reporter: 'Marcus Tan (Safety Officer)',
    recommendation: 'Halt lifting operations in Zone B immediately. Enforce PPE check before re-entry.'
  },
  {
    id: 'ALT-002',
    timestamp: '2026-07-10T11:15:00Z',
    location: 'Zone A - Excavation Deep Trench',
    type: 'Hazardous Condition',
    description: 'Soil erosion and minor crumbling detected along the eastern retaining wall after yesterday\'s heavy rain.',
    severity: 'critical',
    status: 'under-investigation',
    reporter: 'Sarah Jenkins (Geotechnical Engineer)',
    recommendation: 'Evacuate trench depth, deploy reinforcement struts, and monitor structural displacement sensor #04.'
  },
  {
    id: 'ALT-003',
    timestamp: '2026-07-09T14:45:00Z',
    location: 'Zone D - Material Yard',
    type: 'Unsafe Act',
    description: 'Forklift operated at high speeds (exceeding 15km/h site limit) in high-pedestrian logistics corridor.',
    severity: 'medium',
    status: 'resolved',
    reporter: 'David K. (Logistics Lead)',
    recommendation: 'Conduct emergency speed safety toolbox talk and inspect speed governor on unit FL-02.'
  },
  {
    id: 'ALT-004',
    timestamp: '2026-07-10T14:02:00Z',
    location: 'Zone C - Level 12 Framing',
    type: 'Hazardous Condition',
    description: 'Leading-edge fall protection netting found unsecured on the northwest corner of the slab.',
    severity: 'high',
    status: 'active',
    reporter: 'Lee Wei (Superintendent)',
    recommendation: 'Deploy scaffolding crew to anchor the safety netting immediately.'
  }
];

export const INITIAL_CHECKLIST: SafetyChecklistItem[] = [
  { id: 'CHK-001', category: 'PPE', task: 'All site personnel wearing approved Class E helmets & steel-toe boots', checked: true, lastCheckedBy: 'Marcus Tan', lastCheckedTime: '2026-07-10T07:15:00Z' },
  { id: 'CHK-002', category: 'PPE', task: 'Double lanyards worn & hooked for height operations (>1.8m)', checked: false, lastCheckedBy: 'Marcus Tan', lastCheckedTime: '2026-07-10T07:18:00Z' },
  { id: 'CHK-003', category: 'Scaffolding', task: 'Green "SAFE TO USE" tags signed and attached to all active scaffolds', checked: true, lastCheckedBy: 'Lee Wei', lastCheckedTime: '2026-07-10T08:00:00Z' },
  { id: 'CHK-004', category: 'Electrical', task: 'Temporary distribution boards locked, earthed, and weather-protected', checked: true, lastCheckedBy: 'Chen Jin (Electrician)', lastCheckedTime: '2026-07-10T06:45:00Z' },
  { id: 'CHK-005', category: 'Electrical', task: 'All extension cables overhead-routed to avoid trip/water hazards', checked: false, lastCheckedBy: 'Chen Jin (Electrician)', lastCheckedTime: '2026-07-10T06:50:00Z' },
  { id: 'CHK-006', category: 'Machinery', task: 'Pre-operational inspection checklists completed by certified operators', checked: true, lastCheckedBy: 'Sarah Jenkins', lastCheckedTime: '2026-07-10T07:30:00Z' },
  { id: 'CHK-007', category: 'Fire Safety', task: 'Fire extinguishers unblocked, fully charged, and pressure gauges in green', checked: true, lastCheckedBy: 'Marcus Tan', lastCheckedTime: '2026-07-10T07:22:00Z' },
  { id: 'CHK-008', category: 'First Aid', task: 'Level 1-3 first aid kits fully stocked with eye wash and burn dressings', checked: false, lastCheckedBy: 'Marcus Tan', lastCheckedTime: '2026-07-09T16:00:00Z' }
];

export const INITIAL_EQUIPMENT: Equipment[] = [
  {
    id: 'EQ-CR1',
    name: 'Tower Crane Alpha',
    type: 'Tower Crane',
    status: 'operational',
    health: 94,
    gps: { lat: 1.2828, lng: 103.8611 },
    utilization: 78,
    operator: 'Ah Boon',
    nextService: '2026-07-25',
    fuelLevel: 85
  },
  {
    id: 'EQ-EX1',
    name: 'Caterpillar 320D',
    type: 'Excavator',
    status: 'operational',
    health: 82,
    gps: { lat: 1.2821, lng: 103.8605 },
    utilization: 92,
    operator: 'Raj Kumar',
    nextService: '2026-07-18',
    fuelLevel: 42
  },
  {
    id: 'EQ-EX2',
    name: 'Komatsu PC130',
    type: 'Excavator',
    status: 'maintenance',
    health: 45,
    gps: { lat: 1.2831, lng: 103.8622 },
    utilization: 0,
    operator: 'Unassigned',
    nextService: '2026-07-11',
    fuelLevel: 90
  },
  {
    id: 'EQ-MX1',
    name: 'Schwing Stetter 9m³',
    type: 'Concrete Mixer',
    status: 'operational',
    health: 89,
    gps: { lat: 1.2818, lng: 103.8619 },
    utilization: 65,
    operator: 'Tan Ka Seng',
    nextService: '2026-08-01',
    fuelLevel: 68
  },
  {
    id: 'EQ-LD1',
    name: 'Volvo L120H',
    type: 'Loader',
    status: 'critical',
    health: 28,
    gps: { lat: 1.2835, lng: 103.8612 },
    utilization: 15,
    operator: 'Siti Aminah',
    nextService: '2026-07-10', // today!
    fuelLevel: 12
  }
];

export const INITIAL_MATERIALS: MaterialInventory[] = [
  { id: 'MAT-001', name: 'Grade 40 Readymix Concrete', category: 'Structural', quantity: 240, unit: 'm³', threshold: 150, allocated: 180, forecastedDemand: 310 },
  { id: 'MAT-002', name: 'HRB400 Rebar (16mm)', category: 'Structural', quantity: 18.5, unit: 'Tons', threshold: 10.0, allocated: 12.0, forecastedDemand: 22.0 },
  { id: 'MAT-003', name: 'Portland Cement (50kg)', category: 'Structural', quantity: 380, unit: 'Bags', threshold: 500, allocated: 300, forecastedDemand: 650 }, // Low Stock!
  { id: 'MAT-004', name: 'CEMEX Aggregate (20mm)', category: 'Aggregates', quantity: 120, unit: 'Tons', threshold: 80, allocated: 70, forecastedDemand: 110 },
  { id: 'MAT-005', name: 'Copper Core NYY Cable', category: 'Electrical', quantity: 1250, unit: 'Meters', threshold: 800, allocated: 900, forecastedDemand: 1400 },
  { id: 'MAT-006', name: 'PPR Hot/Cold Pipes (25mm)', category: 'Plumbing', quantity: 450, unit: 'Meters', threshold: 500, allocated: 300, forecastedDemand: 580 } // Low Stock!
];

export const INITIAL_RESOURCE_GRID: ResourceGridCell[] = [
  { id: 'Z-A', zone: 'Zone A - Excavation / Foundation', workers: 35, machineryCount: 2, activityLevel: 'high' },
  { id: 'Z-B', zone: 'Zone B - Structural Core Tower', workers: 58, machineryCount: 1, activityLevel: 'high' },
  { id: 'Z-C', zone: 'Zone C - Level 10-15 Framing', workers: 42, machineryCount: 1, activityLevel: 'medium' },
  { id: 'Z-D', zone: 'Zone D - Material Logistics Yard', workers: 14, machineryCount: 2, activityLevel: 'low' }
];

export const INITIAL_LOGS: SiteLog[] = [
  {
    id: 'LOG-001',
    date: '2026-07-10',
    weather: 'Cloudy',
    temperature: 31,
    windSpeed: 14,
    workforceCount: 149,
    activeZones: ['Zone A', 'Zone B', 'Zone C', 'Zone D'],
    summary: 'Concrete casting completed on Level 12 column structures. Trench reinforcement underway in Zone A following geological inspection. Machinery EQ-EX2 sent to workshop for hydraulic valve adjustment.',
    reportedBy: 'Lee Wei (Superintendent)'
  },
  {
    id: 'LOG-002',
    date: '2026-07-09',
    weather: 'Sunny',
    temperature: 33,
    windSpeed: 8,
    workforceCount: 154,
    activeZones: ['Zone A', 'Zone B', 'Zone C'],
    summary: 'Slab reinforcement inspection approved for Zone B. Excavation team progressed deep excavation down to -14m. Material yard received shipment of 15 tons of HRB400 Rebar. Safety training session conducted.',
    reportedBy: 'Lee Wei (Superintendent)'
  },
  {
    id: 'LOG-003',
    date: '2026-07-08',
    weather: 'Stormy',
    temperature: 26,
    windSpeed: 38,
    workforceCount: 130,
    activeZones: ['Zone B', 'Zone C'],
    summary: 'Lifting operations suspended from 13:00 to 16:30 due to high wind speeds and lighting hazard. Major rainwater accumulation pumped out of Zone A excavation pit. Concrete casting delayed to tomorrow morning.',
    reportedBy: 'Lee Wei (Superintendent)'
  }
];

export const INITIAL_MILESTONES: Milestone[] = [
  { id: 'M-1', name: 'Sub-structure Piling & Excavation', plannedStart: '2026-05-01', plannedEnd: '2026-06-15', actualStart: '2026-05-02', actualEnd: '2026-06-20', progress: 100, status: 'completed', category: 'Foundation' },
  { id: 'M-2', name: 'Basement Slurry Retaining Wall', plannedStart: '2026-06-10', plannedEnd: '2026-07-05', actualStart: '2026-06-12', actualEnd: '2026-07-08', progress: 100, status: 'completed', category: 'Foundation' },
  { id: 'M-3', name: 'Podium Reinforcement & Structural Core', plannedStart: '2026-06-20', plannedEnd: '2026-08-30', actualStart: '2026-06-22', progress: 65, status: 'in-progress', category: 'Structural' },
  { id: 'M-4', name: 'Exterior Facade & Curtain Wall Girders', plannedStart: '2026-08-15', plannedEnd: '2026-11-15', progress: 0, status: 'planned', category: 'Exterior' },
  { id: 'M-5', name: 'HVAC Ducting & Primary Chiller Rigging', plannedStart: '2026-09-01', plannedEnd: '2026-12-01', progress: 0, status: 'planned', category: 'HVAC' },
  { id: 'M-6', name: 'Electrical Substation & Cable Racks', plannedStart: '2026-09-10', plannedEnd: '2026-12-15', progress: 5, status: 'in-progress', category: 'Electrical' }
];

export const INITIAL_INSIGHTS: AIInsight[] = [
  {
    id: 'INS-001',
    category: 'safety',
    severity: 'high',
    title: 'Zone A Ground Disruption Alert',
    description: 'Deep trench retaining wall displacement sensor #04 detected minor deviation. This correlates with the wet soil conditions and yesterday\'s heavy stormwater volume.',
    recommendation: 'Temporarily halt mechanical digging within 5m of deep excavation trench A until geotechnical reinforcement structural beams are welded.',
    timestamp: '2026-07-10T22:00:00Z'
  },
  {
    id: 'INS-002',
    category: 'maintenance',
    severity: 'high',
    title: 'Volvo Loader Impending Fuel Starvation',
    description: 'Unit EQ-LD1 (Volvo Loader) is reported at 12% fuel and 28% health, with overdue service schedules. Low fuel combined with potential fluid pump wear may cause system stalling in active logistics corridor.',
    recommendation: 'Halt operational routing for EQ-LD1 immediately. Dispatch mobile fuel bowser and direct the operator to Zone D Workshop for hydraulic system triage.',
    timestamp: '2026-07-10T21:45:00Z'
  },
  {
    id: 'INS-003',
    category: 'resource',
    severity: 'medium',
    title: 'Portland Cement Depletion Risk',
    description: 'Portland Cement bags in stock (380 Bags) have fallen below the critical safety threshold of 500. With upcoming Level 13 structural masonry casting, stock is forecast to run dry in 4.5 days.',
    recommendation: 'Trigger urgent supply dispatch of 300 additional cement bags from CEMEX supply depot with prime routing. Move 4 unassigned workers to assist unloading tomorrow.',
    timestamp: '2026-07-10T20:10:00Z'
  }
];
export const MOCK_USERS = [
  { username: 'pm_wei', password: 'password', name: 'Lee Wei', role: 'Project Manager' },
  { username: 'safety_marcus', password: 'password', name: 'Marcus Tan', role: 'Safety Inspector' },
  { username: 'eng_sarah', password: 'password', name: 'Sarah Jenkins', role: 'Site Engineer' }
];
export const COPTER_FLIGHT_PATH = [
  { lat: 1.2825, lng: 103.8605 },
  { lat: 1.2832, lng: 103.8610 },
  { lat: 1.2835, lng: 103.8622 },
  { lat: 1.2823, lng: 103.8625 },
  { lat: 1.2818, lng: 103.8615 },
  { lat: 1.2825, lng: 103.8605 }
];
