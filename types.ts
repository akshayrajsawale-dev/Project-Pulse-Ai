/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'Admin'
  | 'Project Director'
  | 'Project Manager'
  | 'Planning Engineer'
  | 'QA/QC Engineer'
  | 'Site Engineer'
  | 'Client';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  email: string;
}

export interface ProjectMetrics {
  healthScore: number; // 0-100
  scheduleScore: number; // 0-100
  qualityScore: number; // 0-100
  costScore: number; // 0-100
  resourceScore: number; // 0-100
}

export interface ConstructionProject {
  id: string;
  name: string;
  location: string;
  client: string;
  budget: string; // in Cr or INR
  startDate: string;
  expectedEndDate: string;
  progressPercent: number;
  status: 'On Track' | 'Delayed' | 'Critical';
  metrics: ProjectMetrics;
}

export interface Activity {
  id: string;
  projectId: string;
  name: string;
  wbsCode: string; // Work Breakdown Structure code
  startDate: string;
  endDate: string;
  actualProgress: number; // 0-100
  plannedProgress: number; // 0-100
  owner: string;
  criticalPath: boolean;
}

export interface DPR {
  id: string;
  projectId: string;
  date: string;
  labourCount: number;
  labourShortagePercent: number;
  materialsReceived: string[];
  activitiesCompleted: string[];
  weatherStatus: 'Sunny' | 'Overcast' | 'Rainy' | 'Extreme Heat';
  temperature: number; // in Celsius
  delayRiskFactor: 'Low' | 'Medium' | 'High';
}

export interface Inspection {
  id: string;
  projectId: string;
  activityId: string;
  component: string; // e.g. "Slab reinforcement", "MEP Sleeves"
  date: string;
  inspector: string;
  status: 'Passed' | 'Failed' | 'Pending' | 'Scheduled';
  defectsFound?: string[];
  remediationStatus?: string;
}

export interface NCR {
  id: string;
  projectId: string;
  inspectionId?: string;
  title: string;
  description: string;
  severity: 'Minor' | 'Major' | 'Critical';
  reportedBy: string;
  reportedDate: string;
  targetClosureDate: string;
  status: 'Open' | 'Under Review' | 'Resolved' | 'Closed';
  rootCause?: string;
  correctiveAction?: string;
}

export interface LessonsLearned {
  id: string;
  projectId: string;
  category: 'Concrete' | 'MEP' | 'Foundations' | 'Safety' | 'Procurement' | 'Finishing';
  problem: string;
  impact: string;
  solution: string;
  recommendation: string;
  dateAdded: string;
}

export interface InventoryItem {
  id: string;
  projectId: string;
  name: string;
  requiredQty: number;
  availableQty: number;
  unit: string;
  status: 'In Stock' | 'Critical Shortage' | 'Pending Delivery';
  nextDeliveryDate?: string;
}

export interface EquipmentItem {
  id: string;
  projectId: string;
  name: string;
  status: 'Operational' | 'Idle' | 'Maintenance' | 'Breakdown';
  utilizationPercent: number;
  dailyCost: number; // in INR / day
}

export interface AIRecommendation {
  id: string;
  projectId: string;
  recommendation: string;
  confidence: number; // 0-100
  evidence: string;
  estimatedSavings: string; // e.g., "₹4.6 Lakh"
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Proposed' | 'Assigned' | 'Acknowledged' | 'Resolved';
  assignedTo?: string; // name / role
  assignedDate?: string;
}

export interface Alert {
  id: string;
  projectId: string;
  type: 'Schedule' | 'Quality' | 'Cost' | 'Resource' | 'Safety';
  severity: 'Critical' | 'Warning' | 'Info';
  message: string;
  time: string;
  actionTaken?: boolean;
}

// Specific Sub-Module Interfaces

export interface WorkReadinessChecklist {
  drawingsApproved: boolean;
  drawingsNotes: string;
  materialAvailable: boolean;
  materialNotes: string;
  labourMobilized: boolean;
  labourNotes: string;
  equipmentReady: boolean;
  equipmentNotes: string;
  qaApproved: boolean;
  qaNotes: string;
  consultantApproved: boolean;
  consultantNotes: string;
  safetyCleared: boolean;
  safetyNotes: string;
  overallReadiness: number; // 0-100%
}

export interface QualityPredictionItem {
  defectType: 'Honeycombing' | 'Cold joints' | 'Cracks' | 'Wrong level' | 'Missing sleeves';
  probability: number; // 0-100
  primaryCauses: string[];
  preventionPlan: string[];
  impactSeverity: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface DelayPredictionResult {
  delayProbability: number; // 0-100
  potentialDelayDays: number;
  weatherRisk: 'Low' | 'Medium' | 'High';
  labourRisk: 'Low' | 'Medium' | 'High';
  materialRisk: 'Low' | 'Medium' | 'High';
  inspectionRisk: 'Low' | 'Medium' | 'High';
  topCauses: string[];
  recoveryPlan: string[];
}

export interface CostLeakageResult {
  idleLabourCost: number; // in INR
  idleEquipmentCost: number; // in INR
  reworkCost: number; // in INR
  materialWasteCost: number; // in INR
  totalDailySavingsOpportunity: number; // in INR
  details: {
    idleLabourReasons: string[];
    idleEquipmentReasons: string[];
    reworkSources: string[];
    materialWasteSources: string[];
  };
}

export interface SimulationResult {
  delayImpactDays: number;
  costImpactINR: number;
  labourImpactDesc: string;
  alternativePlan: string[];
  riskFactor: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface ConstructionReport {
  id: string;
  projectId: string;
  type: 'Daily' | 'Weekly' | 'Monthly';
  content: string;
  generatedDate: string;
}

export interface SystemLog {
  timestamp: string;
  service: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
  message: string;
}

export interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp?: string;
  isStructured?: boolean;
  structuredData?: {
    recommendations?: string[];
    reasoning?: string[];
    metrics?: { label: string; value: string | number }[];
  };
}
