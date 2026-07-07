/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize Gemini client if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API successfully initialized on the server.");
  } catch (err) {
    console.error("Failed to initialize Gemini API Client:", err);
  }
} else {
  console.log("No valid GEMINI_API_KEY detected. Server will run with dynamic construction-expert fallback engine.");
}

// Mock Database State (Seeded Data)
const users = [
  { id: "1", username: "admin", name: "Vikram Seth", role: "Admin", email: "vikram.seth@pulseai.com" },
  { id: "2", username: "director", name: "Ananya Sharma", role: "Project Director", email: "ananya.sharma@pulseai.com" },
  { id: "3", username: "pm", name: "Rajesh Kumar", role: "Project Manager", email: "rajesh.kumar@pulseai.com" },
  { id: "4", username: "planning", name: "Siddharth Bose", role: "Planning Engineer", email: "siddharth.bose@pulseai.com" },
  { id: "5", username: "qaqc", name: "Meera Nair", role: "QA/QC Engineer", email: "meera.nair@pulseai.com" },
  { id: "6", username: "site", name: "Amit Patel", role: "Site Engineer", email: "amit.patel@pulseai.com" },
  { id: "7", username: "client", name: "Harish Mehta", role: "Client", email: "harish.mehta@infra-invest.com" }
];

// Active Projects with realistic stats
const projects = [
  {
    id: "proj-1",
    name: "Tower A (Prestige Heights Residential)",
    location: "Sector 62, Gurugram",
    client: "Prestige Group",
    budget: "₹145 Cr",
    startDate: "2025-01-10",
    expectedEndDate: "2027-04-15",
    progressPercent: 42,
    status: "Delayed",
    metrics: {
      healthScore: 68,
      scheduleScore: 62,
      qualityScore: 78,
      costScore: 71,
      resourceScore: 64
    }
  },
  {
    id: "proj-2",
    name: "Metro Line Extension (Segment 4)",
    location: "Bengaluru East",
    client: "BMRCL (Govt)",
    budget: "₹850 Cr",
    startDate: "2024-06-01",
    expectedEndDate: "2027-12-30",
    progressPercent: 58,
    status: "On Track",
    metrics: {
      healthScore: 89,
      scheduleScore: 91,
      qualityScore: 92,
      costScore: 84,
      resourceScore: 88
    }
  },
  {
    id: "proj-3",
    name: "Riverview Commercial Mall",
    location: "Kalyani Nagar, Pune",
    client: "Riverview Infra",
    budget: "₹210 Cr",
    startDate: "2024-11-15",
    expectedEndDate: "2026-11-20",
    progressPercent: 65,
    status: "Critical",
    metrics: {
      healthScore: 52,
      scheduleScore: 48,
      qualityScore: 71,
      costScore: 55,
      resourceScore: 50
    }
  }
];

// Seed activities for Tower A
const activities = [
  { id: "act-101", projectId: "proj-1", name: "Foundations & Excavation", wbsCode: "WBS.1.1", startDate: "2025-01-15", endDate: "2025-04-10", actualProgress: 100, plannedProgress: 100, owner: "Siddharth Bose", criticalPath: false },
  { id: "act-102", projectId: "proj-1", name: "Substructure Concreting", wbsCode: "WBS.1.2", startDate: "2025-04-12", endDate: "2025-08-30", actualProgress: 100, plannedProgress: 100, owner: "Siddharth Bose", criticalPath: false },
  { id: "act-103", projectId: "proj-1", name: "Tower A Podium Slab Pour", wbsCode: "WBS.1.3", startDate: "2025-09-01", endDate: "2025-10-15", actualProgress: 100, plannedProgress: 100, owner: "Amit Patel", criticalPath: false },
  { id: "act-104", projectId: "proj-1", name: "5th Floor Column Reinforcement", wbsCode: "WBS.2.1", startDate: "2025-10-16", endDate: "2025-12-20", actualProgress: 100, plannedProgress: 100, owner: "Amit Patel", criticalPath: false },
  { id: "act-105", projectId: "proj-1", name: "6th Floor Slab Reinforcement & Shuttering", wbsCode: "WBS.2.2", startDate: "2026-06-25", endDate: "2026-07-10", actualProgress: 80, plannedProgress: 100, owner: "Amit Patel", criticalPath: true },
  { id: "act-106", projectId: "proj-1", name: "MEP Sleeve Installations (6th Floor)", wbsCode: "WBS.3.1", startDate: "2026-06-28", endDate: "2026-07-06", actualProgress: 25, plannedProgress: 100, owner: "Amit Patel", criticalPath: true },
  { id: "act-107", projectId: "proj-1", name: "QA Pre-Pour Inspection (Slab 6)", wbsCode: "WBS.4.1", startDate: "2026-07-07", endDate: "2026-07-08", actualProgress: 0, plannedProgress: 100, owner: "Meera Nair", criticalPath: true },
  { id: "act-108", projectId: "proj-1", name: "Concrete Slab 6 Pouring", wbsCode: "WBS.2.3", startDate: "2026-07-09", endDate: "2026-07-11", actualProgress: 0, plannedProgress: 100, owner: "Amit Patel", criticalPath: true }
];

// DPRs (Daily Progress Reports) for Tower A
const dprs = [
  {
    id: "dpr-201",
    projectId: "proj-1",
    date: "2026-07-03",
    labourCount: 145,
    labourShortagePercent: 18,
    materialsReceived: ["Cement OPC 53 Grade - 200 Bags", "Fe500D Reinforcement Steel - 12 Tons"],
    activitiesCompleted: ["6th Floor Column vertical alignment verification"],
    weatherStatus: "Rainy",
    temperature: 28,
    delayRiskFactor: "High"
  },
  {
    id: "dpr-202",
    projectId: "proj-1",
    date: "2026-07-04",
    labourCount: 130, // Shortage today
    labourShortagePercent: 25,
    materialsReceived: ["Ready-Mix Concrete M35 - 30 cum (scheduled, delayed due to traffic)"],
    activitiesCompleted: ["Shuttering support bracing for 6th Floor"],
    weatherStatus: "Overcast",
    temperature: 31,
    delayRiskFactor: "High"
  }
];

// Inspections
const inspections = [
  { id: "insp-301", projectId: "proj-1", activityId: "act-105", component: "6th Floor Slab Steel Binding", date: "2026-07-02", inspector: "Meera Nair", status: "Passed" },
  { id: "insp-302", projectId: "proj-1", activityId: "act-106", component: "MEP Conduit sleeves & Firefighting inserts", date: "2026-07-03", inspector: "Meera Nair", status: "Failed", defectsFound: ["3 sleeves missing in Area B", "Sleeve diameter incorrect in toilet block shaft C"], remediationStatus: "Rework in progress by MEP vendor" },
  { id: "insp-303", projectId: "proj-1", activityId: "act-107", component: "Slab Shuttering Level & Support Alignment", date: "2026-07-04", inspector: "Meera Nair", status: "Pending" }
];

// NCRs (Non-Conformance Reports)
const ncrs = [
  {
    id: "ncr-401",
    projectId: "proj-1",
    inspectionId: "insp-302",
    title: "Incomplete/Incorrect MEP Conduit Sleeves prior to Slab Pour",
    description: "During structural review, multiple MEP sleeves were found uninstalled or in wrong positions. Concreting cannot proceed as this would require extensive core-cutting later, compromising slab reinforcement.",
    severity: "Major",
    reportedBy: "Meera Nair (QA/QC)",
    reportedDate: "2026-07-03",
    targetClosureDate: "2026-07-06",
    status: "Open",
    rootCause: "MEP shop drawings updated (Rev 3) but sub-contractor used outdated Rev 2 layout.",
    correctiveAction: "Halt pour. Re-layout sleeves using Rev 3. Re-inspect by 2026-07-05."
  },
  {
    id: "ncr-402",
    projectId: "proj-1",
    title: "Curing failure in Tower A Block 2 Columns",
    description: "Curing gunny bags found dry for consecutive 24 hours on 3rd floor vertical members during spot inspection.",
    severity: "Minor",
    reportedBy: "Meera Nair (QA/QC)",
    reportedDate: "2026-06-18",
    targetClosureDate: "2026-06-22",
    status: "Closed",
    rootCause: "Water scarcity on 3rd floor riser lines.",
    correctiveAction: "Additional dedicated curing labour deployed and water booster pump installed. Closed after compressive strength rebound test passed."
  }
];

// Lessons Learned Database
const lessonsLearned = [
  {
    id: "les-501",
    projectId: "proj-1",
    category: "MEP",
    problem: "Core cutting required on podium slab due to uncoordinated drainage drawings.",
    impact: "₹12 Lakh extra cost and structural design revision of slab area D.",
    solution: "Mandatory pre-pour BIM clash detection meeting between Structural, Architectural, and MEP partners.",
    recommendation: "Ensure 3D BIM coordination sign-off is a prerequisite in the work readiness checklist.",
    dateAdded: "2025-09-28"
  },
  {
    id: "les-502",
    projectId: "proj-1",
    category: "Concrete",
    problem: "Cold joint formation in foundation raft due to heavy traffic jamming concrete transit mixers.",
    impact: "Honeycomb repairs, delayed raft schedule by 8 days, client penalty clause warning.",
    solution: "Switched to nighttime concrete pours for volumes exceeding 100 cum and setup standby backup batching plant.",
    recommendation: "Establish logistics corridor approval and dual batching arrangements for mega pours.",
    dateAdded: "2025-02-14"
  }
];

// Inventory & Materials
const inventory = [
  { id: "inv-601", projectId: "proj-1", name: "OPC 53 Grade Cement", requiredQty: 1200, availableQty: 320, unit: "Bags", status: "Critical Shortage", nextDeliveryDate: "2026-07-05" },
  { id: "inv-602", projectId: "proj-1", name: "Reinforcement Steel Fe500D", requiredQty: 45, availableQty: 18, unit: "Tons", status: "In Stock" },
  { id: "inv-603", projectId: "proj-1", name: "M35 Grade Concrete Mix", requiredQty: 120, availableQty: 0, unit: "Cum", status: "Pending Delivery", nextDeliveryDate: "2026-07-05" },
  { id: "inv-604", projectId: "proj-1", name: "Plywood Shuttering Sheets", requiredQty: 800, availableQty: 750, unit: "Nos", status: "In Stock" }
];

// Equipment list
const equipment = [
  { id: "eq-701", projectId: "proj-1", name: "Tower Crane TC-02", status: "Operational", utilizationPercent: 88, dailyCost: 22000 },
  { id: "eq-702", projectId: "proj-1", name: "Concrete Pump Truck", status: "Idle", utilizationPercent: 12, dailyCost: 18000 },
  { id: "eq-703", projectId: "proj-1", name: "Excavator CAT 320D", status: "Operational", utilizationPercent: 45, dailyCost: 15000 },
  { id: "eq-704", projectId: "proj-1", name: "DG Power Generator 125KVA", status: "Operational", utilizationPercent: 95, dailyCost: 12000 }
];

// AI Recommendations (AI Decisions Card)
let recommendations = [
  {
    id: "rec-801",
    projectId: "proj-1",
    recommendation: "Delay Slab 6 Pour by 48 Hours to Fix MEP Sleeves",
    confidence: 96,
    evidence: "NCR-401 reports 3 missing MEP sleeves and 1 incorrect conduit diameter. Concrete pour is scheduled for tomorrow. Proceeding will lock errors, requiring future core-cutting costing ₹12L+",
    estimatedSavings: "₹4.6 Lakh",
    priority: "Critical",
    status: "Proposed",
    assignedTo: "",
    assignedDate: ""
  },
  {
    id: "rec-802",
    projectId: "proj-1",
    recommendation: "Re-route Concrete Transit Mixers to Night Pour Protocol",
    confidence: 89,
    evidence: "Weather prediction shows 85% rain chance between 1 PM and 5 PM tomorrow, which will cause city traffic congestion. Local government has issued heavy traffic warnings during midday hours.",
    estimatedSavings: "₹2.2 Lakh",
    priority: "High",
    status: "Proposed",
    assignedTo: "",
    assignedDate: ""
  },
  {
    id: "rec-803",
    projectId: "proj-1",
    recommendation: "Consolidate Tower Crane Operators Overtime",
    confidence: 78,
    evidence: "Tower Crane utilization hits 92% peak at 10 AM-2 PM, creating a hoisting bottleneck for rebar materials. Steel binding is currently 20% behind schedule on Slab 6.",
    estimatedSavings: "₹1.5 Lakh",
    priority: "Medium",
    status: "Proposed",
    assignedTo: "",
    assignedDate: ""
  }
];

// Alerts
const alerts = [
  { id: "alt-901", projectId: "proj-1", type: "Quality", severity: "Critical", message: "Incomplete MEP Sleeves on 6th Floor Slab (NCR-401) blocks scheduled concrete pour", time: "2 hours ago", actionTaken: false },
  { id: "alt-902", projectId: "proj-1", type: "Resource", severity: "Warning", message: "Labour Shortage of 25% on 6th Floor steel reinforcement binding", time: "4 hours ago", actionTaken: false },
  { id: "alt-903", projectId: "proj-1", type: "Cost", severity: "Warning", message: "Concrete pump truck idle for 6+ hours due to delayed site deliveries", time: "1 day ago", actionTaken: false }
];

async function startServer() {
  const app = express();
  app.use(express.json());

  // API endpoint for login
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    // Simple demo auth
    const matchedUser = users.find(u => u.username === username.toLowerCase());
    if (matchedUser && password) {
      res.json({
        success: true,
        token: `mock-jwt-token-${matchedUser.id}-${Date.now()}`,
        user: matchedUser
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials. Try using role usernames (e.g. admin, director, pm, planning, qaqc, site, client)." });
    }
  });

  // Projects endpoints
  app.get("/api/users", (req, res) => {
    res.json(users);
  });

  app.get("/api/projects", (req, res) => {
    res.json(projects);
  });

  app.get("/api/projects/:projectId", (req, res) => {
    const { projectId } = req.params;
    const project = projects.find(p => p.id === projectId);
    if (project) {
      res.json(project);
    } else {
      res.status(404).json({ error: "Project not found" });
    }
  });

  app.get("/api/projects/:projectId/activities", (req, res) => {
    const { projectId } = req.params;
    const projectActivities = activities.filter(a => a.projectId === projectId);
    res.json(projectActivities);
  });

  app.get(["/api/projects/:projectId/dpr", "/api/projects/:projectId/dprs"], (req, res) => {
    const { projectId } = req.params;
    const projectDprs = dprs.filter(d => d.projectId === projectId);
    res.json(projectDprs);
  });

  app.get("/api/projects/:projectId/inspections", (req, res) => {
    const { projectId } = req.params;
    const projectInspections = inspections.filter(i => i.projectId === projectId);
    res.json(projectInspections);
  });

  app.post("/api/projects/:projectId/inspections", (req, res) => {
    const { projectId } = req.params;
    const { activityId, component, date, inspector, status, defectsFound } = req.body;
    
    const newInsp = {
      id: `insp-${Date.now()}`,
      projectId,
      activityId: activityId || "act-105",
      component: component || "Visual Check",
      date: date || new Date().toISOString().split('T')[0],
      inspector: inspector || "QA/QC User",
      status: status || "Scheduled",
      defectsFound: defectsFound || []
    };
    inspections.push(newInsp);
    res.json(newInsp);
  });

  app.get("/api/projects/:projectId/ncrs", (req, res) => {
    const { projectId } = req.params;
    const projectNcrs = ncrs.filter(n => n.projectId === projectId);
    res.json(projectNcrs);
  });

  app.post("/api/projects/:projectId/ncrs", (req, res) => {
    const { projectId } = req.params;
    const { title, description, severity, reportedBy, targetClosureDate } = req.body;
    const newNcr = {
      id: `ncr-${Date.now()}`,
      projectId,
      title: title || "New Deviation",
      description: description || "",
      severity: severity || "Minor",
      reportedBy: reportedBy || "QA/QC Inspector",
      reportedDate: new Date().toISOString().split('T')[0],
      targetClosureDate: targetClosureDate || new Date(Date.now() + 5*24*60*60*1000).toISOString().split('T')[0],
      status: "Open" as const,
      rootCause: "",
      correctiveAction: ""
    };
    ncrs.push(newNcr);
    res.json(newNcr);
  });

  app.post("/api/ncrs/:ncrId/resolve", (req, res) => {
    const { ncrId } = req.params;
    const ncr = ncrs.find(n => n.id === ncrId);
    if (ncr) {
      ncr.status = "Resolved";
      // Dynamic response update
      res.json({ success: true, ncr });
    } else {
      res.status(404).json({ error: "NCR not found" });
    }
  });

  app.get("/api/projects/:projectId/lessons", (req, res) => {
    const { projectId } = req.params;
    const projectLessons = lessonsLearned.filter(l => l.projectId === projectId);
    res.json(projectLessons);
  });

  app.post("/api/projects/:projectId/lessons", (req, res) => {
    const { projectId } = req.params;
    const { category, problem, impact, solution, recommendation } = req.body;
    const newLesson = {
      id: `les-${Date.now()}`,
      projectId,
      category: category || "General",
      problem,
      impact,
      solution,
      recommendation,
      dateAdded: new Date().toISOString().split('T')[0]
    };
    lessonsLearned.push(newLesson);
    res.json(newLesson);
  });

  app.get("/api/projects/:projectId/inventory", (req, res) => {
    const { projectId } = req.params;
    const projectInventory = inventory.filter(i => i.projectId === projectId);
    res.json(projectInventory);
  });

  app.get("/api/projects/:projectId/equipment", (req, res) => {
    const { projectId } = req.params;
    const projectEquipment = equipment.filter(e => e.projectId === projectId);
    res.json(projectEquipment);
  });

  app.get("/api/projects/:projectId/recommendations", (req, res) => {
    const { projectId } = req.params;
    const projectRecs = recommendations.filter(r => r.projectId === projectId);
    res.json(projectRecs);
  });

  // Assign recommendation - dynamic impact!
  app.post([
    "/api/recommendations/:id/assign",
    "/api/projects/:projectId/recommendations/:id/assign"
  ], (req, res) => {
    const { id } = req.params;
    const { assignee } = req.body;
    const rec = recommendations.find(r => r.id === id);
    if (rec) {
      rec.status = "Assigned";
      rec.assignedTo = assignee || "Project Manager";
      rec.assignedDate = new Date().toISOString().split('T')[0];

      // Dynamic feedback: Solve the alert & improve project score!
      const project = projects.find(p => p.id === rec.projectId);
      if (project) {
        if (id === "rec-801") { // Delayed Slab 6
          project.metrics.qualityScore = Math.min(100, project.metrics.qualityScore + 8);
          project.metrics.scheduleScore = Math.min(100, project.metrics.scheduleScore + 4);
          project.metrics.healthScore = Math.round(
            (project.metrics.scheduleScore + project.metrics.qualityScore + project.metrics.costScore + project.metrics.resourceScore) / 4
          );
          // Mark relevant alert as actionTaken
          const targetAlert = alerts.find(a => a.id === "alt-901");
          if (targetAlert) targetAlert.actionTaken = true;
        } else if (id === "rec-802") { // Transit Mixer nights
          project.metrics.scheduleScore = Math.min(100, project.metrics.scheduleScore + 6);
          project.metrics.healthScore = Math.round(
            (project.metrics.scheduleScore + project.metrics.qualityScore + project.metrics.costScore + project.metrics.resourceScore) / 4
          );
        } else if (id === "rec-803") { // Crane operators
          project.metrics.resourceScore = Math.min(100, project.metrics.resourceScore + 10);
          project.metrics.healthScore = Math.round(
            (project.metrics.scheduleScore + project.metrics.qualityScore + project.metrics.costScore + project.metrics.resourceScore) / 4
          );
          const targetAlert = alerts.find(a => a.id === "alt-902");
          if (targetAlert) targetAlert.actionTaken = true;
        }
      }

      res.json({ success: true, recommendation: rec, project });
    } else {
      res.status(404).json({ error: "Recommendation not found" });
    }
  });

  app.get("/api/projects/:projectId/alerts", (req, res) => {
    const { projectId } = req.params;
    const projectAlerts = alerts.filter(a => a.projectId === projectId);
    res.json(projectAlerts);
  });

  // Work Readiness Evaluation endpoint
  app.get("/api/projects/:projectId/work-readiness/:activityId", (req, res) => {
    const { projectId, activityId } = req.params;
    
    // Dynamic readiness generation based on actual activity and database status
    let responseData = {
      drawingsApproved: true,
      drawingsNotes: "Rev 3 approved and signed-off by Structural Consultant on 2026-06-20.",
      materialAvailable: true,
      materialNotes: "Reinforcement Steel available on site. Shuttering sheets prepared.",
      labourMobilized: true,
      labourNotes: "130 carpenters and binders active.",
      equipmentReady: true,
      equipmentNotes: "Tower crane and backup power generator certified. Concrete pump on standby.",
      qaApproved: true,
      qaNotes: "Formwork checks signed off.",
      consultantApproved: true,
      consultantNotes: "Client representative approved reinforcement spacing.",
      safetyCleared: true,
      safetyNotes: "Double-deck scaffolding inspected. Lifelines anchored.",
      overallReadiness: 100
    };

    if (activityId === "act-106") { // MEP sleeves
      // Failed inspection influences this
      responseData = {
        drawingsApproved: false,
        drawingsNotes: "Clash detected in Area B sleeves. Drawing verification required.",
        materialAvailable: true,
        materialNotes: "Sleeves and conduit material available on-site.",
        labourMobilized: false,
        labourNotes: "MEP subcontractor team short of 4 master technicians today.",
        equipmentReady: true,
        equipmentNotes: "Hilti drills and templates on site.",
        qaApproved: false,
        qaNotes: "NCR-401 issued! Blocked by QA due to improper sleeves positioning.",
        consultantApproved: false,
        consultantNotes: "Consultant refused sign-off until NCR correction is inspected.",
        safetyCleared: true,
        safetyNotes: "Working platform cleared and safety mesh installed.",
        overallReadiness: 45
      };
    } else if (activityId === "act-108") { // Concrete Pour
      // Blocked because of MEP sleeves failure
      const activeNcr = ncrs.find(n => n.id === "ncr-401" && n.status === "Open");
      const mepReady = !activeNcr;
      
      responseData = {
        drawingsApproved: true,
        drawingsNotes: "6th floor general structural details fully signed off.",
        materialAvailable: false,
        materialNotes: "M35 concrete pending batch plant coordination (waiting on sleep layout). OPC cement critical.",
        labourMobilized: true,
        labourNotes: "Steel binders ready but pour gang waiting.",
        equipmentReady: false,
        equipmentNotes: "Concrete pump truck idle due to lack of supply coordination.",
        qaApproved: mepReady,
        qaNotes: mepReady ? "Re-inspection of sleeves passed." : "NCR-401 for MEP sleeves remains OPEN. Concreting strictly BLOCKED.",
        consultantApproved: mepReady,
        consultantNotes: mepReady ? "Final pour card signed off." : "Pour card held back due to missing sleeves.",
        safetyCleared: true,
        safetyNotes: "Scaffolding loading test certificate active.",
        overallReadiness: mepReady ? 92 : 58
      };
    }

    res.json(responseData);
  });

  // Quality Predictions
  app.get("/api/projects/:projectId/quality-predictions", (req, res) => {
    const { projectId } = req.params;
    // Standard high-quality predictive risk items
    const predictions = [
      {
        defectType: "Honeycombing",
        probability: 68,
        primaryCauses: [
          "Low slump in heavy reinforcement zone",
          "Ineffective mechanical vibration in column-beam junctions",
          "High pouring drop height (>1.5 meters)"
        ],
        preventionPlan: [
          "Incorporate micro-concrete or self-compacting concrete (SCC) at dense junctions",
          "Utilize twin-formwork needle vibrators with a strict 30-second insertion grid",
          "Set up flexible tremie pipes to limit the free-fall drop of fresh concrete"
        ],
        impactSeverity: "High"
      },
      {
        defectType: "Cold joints",
        probability: 72,
        primaryCauses: [
          "Transit mixer traffic congestion during peak daytime hours",
          "Continuous concrete supply chain breakdown",
          "Ambient heat triggering pre-setting of concrete in-transit"
        ],
        preventionPlan: [
          "Enforce cold-joint retarder admixtures in batch mix",
          "Establish standby staging mixers on-site",
          "Shift concrete pouring activities to night shift (6 PM to 6 AM)"
        ],
        impactSeverity: "Major"
      },
      {
        defectType: "Cracks",
        probability: 45,
        primaryCauses: [
          "Rapid evaporation under intense dry winds",
          "Inadequate water curing of vertical surface concrete",
          "High heat of hydration on thick slabs"
        ],
        preventionPlan: [
          "Apply chemical curing compounds immediately after form stripping",
          "Mandate wet hessian cloth wrapping with automatic sprinklers",
          "Utilize ice-cooled water at batching plant to lower placement temp (<30°C)"
        ],
        impactSeverity: "Medium"
      },
      {
        defectType: "Missing sleeves",
        probability: 85,
        primaryCauses: [
          "Clashed drawings between MEP duct routes and slab structural rebar",
          "Lack of coordination between electrical subcontractor and RCC team",
          "Rushed timeline leading to skipping of pre-pour checklists"
        ],
        preventionPlan: [
          "Execute full pre-pour checklist clearance",
          "Deploy coordinate-marking spray on shuttering prior to rebar laying",
          "Authorize digital pour card sign-off on-site using Project Pulse tablet"
        ],
        impactSeverity: "Critical"
      }
    ];
    res.json(predictions);
  });

  // Delay Prediction
  app.get("/api/projects/:projectId/delay-prediction", (req, res) => {
    const { projectId } = req.params;
    
    // Look at active NCR status
    const pendingNcr = ncrs.find(n => n.projectId === projectId && n.status === "Open");
    const probability = pendingNcr ? 88 : 34;
    const potentialDays = pendingNcr ? 4 : 1;
    const recovery = pendingNcr 
      ? [
          "Deploy double shift for MEP sleeve correction (Target closure tomorrow morning)",
          "Authorize standby concrete batching to secure placement capacity",
          "Fast-track QA/QC inspector mobilization for instant re-inspection"
        ]
      : [
          "Maintain daily progress tracking cycle",
          "Prepare buffer stockpile of aggregate and cement on site"
        ];

    res.json({
      delayProbability: probability,
      potentialDelayDays: potentialDays,
      weatherRisk: "Medium",
      labourRisk: pendingNcr ? "High" : "Low",
      materialRisk: "Medium",
      inspectionRisk: pendingNcr ? "High" : "Low",
      topCauses: pendingNcr 
        ? [
            "NCR-401 (MEP sleeve layout failure) holding back 6th Floor pour card approval",
            "25% Skilled labor deficit on steel rebinding tasks",
            "Daytime monsoon shower warning creating logistics bottlenecks for mixers"
          ]
        : [
            "Normal weather fluctuation risk",
            "General material logistics buffer delays"
          ],
      recoveryPlan: recovery
    });
  });

  // Cost Leakage tracking
  app.get("/api/projects/:projectId/cost-leakage", (req, res) => {
    const { projectId } = req.params;
    
    // If the recommendations are assigned, leakage reduces!
    const rec801Assigned = recommendations.find(r => r.id === "rec-801")?.status === "Assigned";
    const rec802Assigned = recommendations.find(r => r.id === "rec-802")?.status === "Assigned";
    const rec803Assigned = recommendations.find(r => r.id === "rec-803")?.status === "Assigned";

    const baseLabourLeakage = rec803Assigned ? 8000 : 42000;
    const baseEquipmentLeakage = rec802Assigned ? 6000 : 28000;
    const baseReworkLeakage = rec801Assigned ? 5000 : 120000;
    const baseWasteLeakage = 15000;

    const totalLeakage = baseLabourLeakage + baseEquipmentLeakage + baseReworkLeakage + baseWasteLeakage;
    const totalDailySavingsOpportunity = (rec801Assigned ? 0 : 120000) + (rec802Assigned ? 0 : 22000) + (rec803Assigned ? 0 : 34000);

    res.json({
      idleLabourCost: baseLabourLeakage,
      idleEquipmentCost: baseEquipmentLeakage,
      reworkCost: baseReworkLeakage,
      materialWasteCost: baseWasteLeakage,
      totalDailySavingsOpportunity: totalDailySavingsOpportunity,
      details: {
        idleLabourReasons: rec803Assigned 
          ? ["Minor vertical logistics delays"] 
          : ["25% Steel binding gang on hold due to crane crane material loading bottlenecks", "Concrete pouring gang idle waiting on slab approval"],
        idleEquipmentReasons: rec802Assigned 
          ? ["Normal turnaround times"] 
          : ["Transit concrete pump truck idle for 6 hours due to daytime city traffic congestion of concrete mixers"],
        reworkSources: rec801Assigned 
          ? ["Completed alignment repairs"] 
          : ["Potential post-pour structural core cutting for 3 missing toilet shafts and 1 firefighting line"],
        materialWasteSources: ["Slight mortar spillage during plaster scaffolding transfers"]
      }
    });
  });

  // What-If Simulation Engine with Gemini integration and local fallback
  app.post("/api/projects/:projectId/simulate", async (req, res) => {
    const { projectId } = req.params;
    const { actionToSimulate, daysToPostpone, selectedActivityId } = req.body;

    const promptText = `As an expert Construction AI consultant, simulate the exact project impacts for the following scenario:
    Project: ${projectId === "proj-1" ? "Tower A Prestige Heights Residential" : "Metro Line Extension Segment 4"}
    Action: Postpone ${actionToSimulate || "Concrete Slab Pouring"} by ${daysToPostpone || 2} days.
    Selected Activity: ${selectedActivityId || "Slab 6 Pouring"}
    
    Please analyze and return a strictly structured JSON response. Do not include markdown codeblocks or outer formatting, return only raw valid JSON object.
    Required schema:
    {
      "delayImpactDays": number (estimate actual delay impact in days on overall project finish),
      "costImpactINR": number (estimated cost impact in INR, representing idle labor, equipment penalties, storage),
      "labourImpactDesc": "string (impact on labor schedule, staging and morale)",
      "alternativePlan": [ "string array of step-by-step recommendations to optimize the decision" ],
      "riskFactor": "Low" | "Medium" | "High" | "Critical"
    }`;

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptText,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                delayImpactDays: { type: Type.INTEGER, description: "Calculated delay on total project schedule in days" },
                costImpactINR: { type: Type.INTEGER, description: "Total additional expenditure/loss in INR" },
                labourImpactDesc: { type: Type.STRING, description: "Impact description on workers and subcontractor allocation" },
                alternativePlan: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Mitigation steps to overcome the postponement impact"
                },
                riskFactor: { type: Type.STRING, description: "Computed project level risk level" }
              },
              required: ["delayImpactDays", "costImpactINR", "labourImpactDesc", "alternativePlan", "riskFactor"]
            }
          }
        });

        const textResponse = response.text;
        if (textResponse) {
          const parsedResult = JSON.parse(textResponse.trim());
          return res.json(parsedResult);
        }
      } catch (err) {
        console.error("Gemini simulation failed, utilizing smart local engine:", err);
      }
    }

    // High fidelity dynamic construction expert fallback generator
    const calculatedDelay = Number(daysToPostpone || 2) + (projectId === "proj-1" ? 1 : 0);
    const costFactor = projectId === "proj-1" ? 185000 : 450000;
    const calculatedCost = calculatedDelay * costFactor;
    
    const isSlab = String(actionToSimulate).toLowerCase().includes("slab") || String(actionToSimulate).toLowerCase().includes("pour");

    const fallbackResult = {
      delayImpactDays: calculatedDelay,
      costImpactINR: calculatedCost,
      labourImpactDesc: isSlab 
        ? `Slab concreting gang (${projectId === "proj-1" ? "130" : "280"} workers) must be stood down. Subcontractor demobilization risk exists, and remobilization lead time will add to the critical path.`
        : "Moderate labor disruption. Reinforcement crew can be temporarily re-assigned to secondary blocks.",
      alternativePlan: isSlab 
        ? [
            "Use early-strength concrete mix with accelerators to reduce shutter stripping time from 14 days to 9 days.",
            "Schedule steel reinforcement prep for Next Floor columns off-site on staging yards to recoup 48 hours.",
            "Deploy parallel curing gangs with high-performance water misters to fast-track subsequent vertical alignments.",
            "Request special midnight transport permits from Gurugram Traffic Police to ensure unbroken ready-mix deliveries."
          ]
        : [
            "Re-sequence next non-critical path excavation blocks.",
            "Optimize plant machinery schedules to minimize standby costs.",
            "Pre-order material bags to bypass standard logistics delivery buffers."
          ],
      riskFactor: calculatedDelay > 3 ? "High" : "Medium"
    };

    res.json(fallbackResult);
  });

  // Report Generator endpoint
  app.post([
    "/api/projects/:projectId/generate-report",
    "/api/projects/:projectId/reports/generate"
  ], async (req, res) => {
    const { projectId } = req.params;
    const { reportType } = req.body; // "Daily", "Weekly", "Monthly", "Executive"

    const project = projects.find(p => p.id === projectId) || projects[0];
    const projectActivities = activities.filter(a => a.projectId === projectId);
    const activeNcrs = ncrs.filter(n => n.projectId === projectId && n.status === "Open");

    const promptText = `As Project Pulse AI Executive Reporting engine, generate a comprehensive professional ${reportType || "Daily"} Progress and Intelligence Report for the following construction site:
    Project: ${project.name}
    Location: ${project.location}
    Overall Progress: ${project.progressPercent}%
    Status: ${project.status}
    Scores -> Schedule: ${project.metrics.scheduleScore}, Quality: ${project.metrics.qualityScore}, Cost: ${project.metrics.costScore}, Resources: ${project.metrics.resourceScore}
    Open Non-Conformance Reports (NCRs): ${activeNcrs.length} items
    Active critical issues: Incomplete MEP conduit sleeves prior to slab concrete pour.
    
    Please generate the report in a professional corporate format. Include:
    1. Executive Summary
    2. Critical Milestones & Progress Tracking (based on 6th Floor Slab Reinforcement & MEP sleeves activities)
    3. Non-Conformance & Defect Diagnostics (analysis of MEP sleeves NCR-401)
    4. Proactive AI Interventions & Recommended Mitigation Decisions (e.g. delaying slab, night pour, crane optimization)
    5. Forecasted Cost & Schedule Outlook.
    
    Return the response as a single detailed markdown text string. Do not include JSON tags, generate it as structured markdown.`;

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptText
        });
        const mdText = response.text;
        if (mdText) {
          return res.json({
            type: reportType || "Daily",
            generatedDate: new Date().toISOString().split('T')[0],
            content: mdText
          });
        }
      } catch (err) {
        console.error("Gemini report generation failed, utilizing smart fallback:", err);
      }
    }

    // High fidelity beautiful corporate fallback Report in markdown
    const mdFallback = `
# PROJECT PULSE AI — ${(reportType || "Daily").toUpperCase()} INTELLIGENCE REPORT
**Date:** ${new Date().toISOString().split('T')[0]}  
**Project Site:** ${project.name} — ${project.location}  
**Overall Physical Progress:** ${project.progressPercent}% (${project.status})  
**Platform Configuration:** Live Decision Intelligence Enabled  

---

## 1. Executive Summary
This report presents an AI-driven progress and risk diagnostic overview for ${project.name}. Currently, the site health score stands at **${project.metrics.healthScore}/100**, driven down primarily by coordination friction on the critical path. The **Schedule Score is ${project.metrics.scheduleScore}** and **Resource Score is ${project.metrics.resourceScore}**, indicating active bottlenecks in crane hoisting times and skilled bar-binder availability.

Proactive intervention is required immediately to prevent a critical path delay.

---

## 2. Critical Path & Milestones Status
*   **6th Floor Slab Reinforcement & Shuttering (WBS.2.2):** Currently at **80% physical completion**. The planned milestone for completion was yesterday, representing a **48-hour schedule slippage**. 
*   **MEP Sleeve Installations (WBS.3.1):** Delayed at **25% progress** due to drawing revisions and structural clashes. This task is holding back the Pre-Pour QA Inspection and subsequent concreting.
*   **M35 Structural Concreting (WBS.2.3):** Pour card is currently **BLOCKED** by the QA/QC unit pending remediation of open non-conformance items.

---

## 3. Non-Conformance (NCR) & Quality Diagnostics
*   **NCR-401 (Major - Open):** "Incomplete/Incorrect MEP Conduit Sleeves prior to Slab Pour". 
    *   *Diagnostic Analysis:* Digital shop drawings coordination failed as the field contractor was utilizing revision 2 instead of the approved BIM-coordinated revision 3 drawing layout. 
    *   *Structural Risk:* Pouring concrete with missing sleeves would require structural core-cutting of cured concrete later. This damages structural integrity, severs reinforcement steel bars, and incurs an estimated cost leakage of **₹12,0,000+** in addition to a 6-day rework cycle.

---

## 4. AI-Powered Decision Recommendations
The Project Pulse AI engine has computed the optimal action pathway:
1.  **Delay Slab 6 Pour by 48 Hours:** (Confidence: 96%). This is the absolute highest priority. Remediate MEP conduit sleeve alignments in coordinate zones A, B and toilet blocks prior to pouring. Cost of delay is estimated at ₹1.8 Lakh in standby labor, which saves **₹4.6 Lakh net** against future core-cutting.
2.  **Transition to Nighttime Placement Protocol:** (Confidence: 89%). Coordinate M35 transit mixer logistics with night shift delivery windows. This bypasses Gurugram peak traffic congestion, keeps concrete pour continuous, and lowers the probability of cold joints from 72% to under 15%.
3.  **Deploy Dual Crane Shifts:** Expand crane operator hours to clear steel bar distribution bottlenecks, accelerating horizontal binding speed by 22%.

---

## 5. Cost-Benefit & Schedule Forecast
*   **Current Cost Leakage Rate:** ₹${(activeNcrs.length > 0 ? 198000 : 4process.env.PORT || 3000).toLocaleString()}/day in idle resources and potential rework.
*   **Projected Schedule Recovery:** Immediate assignment of the Slab Delay recommendation is forecast to recover **3 critical path days** by ensuring first-time-right construction quality.

**Report Compiled by:** Project Pulse AI Engine  
**Access Authorization:** Level-4 Director Access Verified
`;

    res.json({
      type: reportType || "Daily",
      generatedDate: new Date().toISOString().split('T')[0],
      content: mdFallback.trim()
    });
  });

  // AI Chat Assistant with Live Gemini Core Integration
  app.post("/api/chat", async (req, res) => {
    const { messages, currentProjectId, message, projectId, chatHistory } = req.body;
    
    // Adapt frontend request format to what server expects or vice versa
    const activeMessages = messages || (chatHistory ? [...chatHistory, { sender: 'user', text: message }] : [{ sender: 'user', text: message }]);
    const activeProjectId = currentProjectId || projectId;
    const lastUserMsg = activeMessages[activeMessages.length - 1]?.text || message || "";

    const project = projects.find(p => p.id === activeProjectId) || projects[0];
    const projectActivities = activities.filter(a => a.projectId === project.id);
    const activeNcrs = ncrs.filter(n => n.projectId === project.id && n.status === "Open");
    const activeRecs = recommendations.filter(r => r.projectId === project.id);

    const systemInstruction = `You are the core AI of Project Pulse AI, an advanced construction Decision Intelligence platform.
    You possess expert-level knowledge of civil engineering, structural construction logistics, project controls (CPM scheduling), QA/QC protocols (like NCR and pour cards), and cost optimization.
    You are answering questions from project managers, directors, and engineers on-site.
    
    Current Project Context:
    - Name: ${project.name}
    - Location: ${project.location}
    - Progress: ${project.progressPercent}% physical completion (Status: ${project.status})
    - Project Metrics -> Overall Health: ${project.metrics.healthScore}, Schedule Score: ${project.metrics.scheduleScore}, Quality: ${project.metrics.qualityScore}, Cost: ${project.metrics.costScore}, Resource Score: ${project.metrics.resourceScore}
    - Activities: ${JSON.stringify(projectActivities.map(a => ({ name: a.name, progress: a.actualProgress, critical: a.criticalPath })))}
    - Active Open NCRs: ${JSON.stringify(activeNcrs.map(n => ({ title: n.title, severity: n.severity })))}
    - Platform Decisions Available: ${JSON.stringify(activeRecs.map(r => ({ rec: r.recommendation, confidence: r.confidence, savings: r.estimatedSavings, status: r.status })))}
    
    Guidelines:
    1. Speak with elite professional composure. Keep responses structured, concise, and direct.
    2. Address real-world structural construction elements directly (drawings, steel binding, shuttering, MEP conduit clearances, cold joints, batching plants, core cutting).
    3. When answering questions like "What should I do today?" or "Why is Tower A delayed?", refer explicitly to the project context above. Explain the exact critical path activity slip, the MEP sleeve failure (NCR-401), the labor shortfalls, and recommend assigning the critical AI decisions.
    4. Return your output in a format that has:
       - Clear, highly professional reasoning paragraphs.
       - A structured bullet list of actionable steps.
       - You can suggest specific metrics.
    5. Always remain constructive and focus on saving costs, ensuring safety, and recovering schedule lag.`;

    if (ai) {
      try {
        // Build the contents history from frontend message array
        const contents = activeMessages.map((m: any) => ({
          role: m.sender === "user" ? "user" : "model",
          parts: [{ text: m.text }]
        }));

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.2
          }
        });

        const reply = response.text;
        if (reply) {
          // Check if structured data is warranted
          let isStructured = false;
          let structuredData = {};

          if (lastUserMsg.toLowerCase().includes("today") || lastUserMsg.toLowerCase().includes("predict") || lastUserMsg.toLowerCase().includes("delayed")) {
            isStructured = true;
            structuredData = {
              recommendations: activeRecs.filter(r => r.status === "Proposed").map(r => `${r.recommendation} (${r.estimatedSavings} savings)`),
              reasoning: [
                `MEP Sleeve inspection failure (NCR-401) is currently blocking the Slab 6 Concrete Pour card.`,
                `Labour force is operating at a 25% binding specialist deficit on the critical path vertical members.`,
                `Midday overcast weather poses a 72% likelihood of cold joint risks if transit mixers get stuck in Gurugram traffic.`
              ]
            };
          }

          return res.json({
            reply: reply,
            text: reply,
            isStructured,
            structuredData
          });
        }
      } catch (err) {
        console.error("Gemini Chat failed, utilizing smart expert fallback:", err);
      }
    }

    // High fidelity construction AI assistant fallback
    let replyText = "";
    let isStructured = false;
    let structuredData = {};

    const msgLower = lastUserMsg.toLowerCase();

    if (msgLower.includes("today") || msgLower.includes("do today")) {
      replyText = `### Project Pulse AI Operational Directive for Today:

I have analyzed the real-time site data for **${project.name}** and identified a critical path constraint on **6th Floor Slab Reinforcement (WBS.2.2)**. 

To prevent a permanent schedule slippage of **4 days** and secure quality metrics, execute the following operational steps immediately:

1.  **Remediate MEP Sleeves (Critical):** Do not sign off on the 6th Floor Concrete Pour card. Issue an immediate directive to the MEP subcontractor to align conduits as per approved Rev 3 shop drawings to resolve **NCR-401**.
2.  **Authorize the Slab 6 Pour Postponement Recommendation:** Delaying the pour by 48 hours is the mathematically optimal choice. It incurs a negligible standby charge of ₹1.8 Lakh while saving **₹4.6 Lakh** in future core-drilling.
3.  **Optimize Hoisting Operations:** Allocate the main Tower Crane (TC-02) to hoist vertical reinforcement bundles for Slab 6 between 2 PM and 6 PM to clear the material buffer gap.
4.  **Initiate Night Shift Pre-pour Drills:** Prepare high-intensity vertical lighting so that horizontal shutter inspections can proceed instantly once MEP sleeves are locked.`;

      isStructured = true;
      structuredData = {
        recommendations: [
          "Delay Slab 6 Pour by 48 Hours to Fix MEP Sleeves (₹4.6 Lakh Savings)",
          "Re-route Concrete Transit Mixers to Night Pour Protocol (₹2.2 Lakh Savings)"
        ],
        reasoning: [
          "NCR-401 (MEP sleeve layout failure) blocks 6th Floor pour card approval.",
          "Tower crane TC-02 material hoisting bottlenecks are slowing down critical steel binding."
        ],
        metrics: [
          { label: "Slab 6 Pour Status", value: "Blocked (NCR-401)" },
          { label: "Labour Deficit", value: "25% in Rebar binding" },
          { label: "Active Critical Alerts", value: "3" }
        ]
      };
    } else if (msgLower.includes("delayed") || msgLower.includes("tower a") || msgLower.includes("tower")) {
      replyText = `### Delay Diagnostic Report for ${project.name}:

Tower A is currently experiencing a cumulative delay of **4 days** on the 6th Floor slab cycle. My diagnostic root-cause tracking isolates three major factors:

1.  **QA Block on Pre-Pour Checklist (Primary Cause):** The scheduled concrete pour for Slab 6 is blocked due to **NCR-401 (Major)**. The MEP subcontractor installed sleeve inserts using obsolete drawings (Rev 2), missing 3 crucial bathroom shafts.
2.  **Critical Path Resource Congestion:** Tower crane (TC-02) utilization is at 88%, which has bottlenecked the movement of rebar bundles to the 6th floor platform. This has delayed the horizontal steel binders by 24 hours.
3.  **Labour Deficit:** Active skilled steel binders count is at 130 vs a target of 175 (25% labor shortage today).

**Immediate Recovery Action:**  
Assign **Decision Recommendation REC-801** inside your Daily Decision Centre. This will shift the concrete mixers, allocate double shifts for MEP re-alignment, and clear the NCR. Once resolved, the schedule score is forecast to bounce back to **68%** within 48 hours.`;
      
      isStructured = true;
      structuredData = {
        recommendations: ["Delay Slab 6 Pour by 48 Hours to Fix MEP Sleeves (₹4.6 Lakh Savings)"],
        reasoning: [
          "MEP shop drawings mismatch (Rev 2 vs Rev 3) caused incorrect sleeve spacing.",
          "Curing labor diverted due to local water supply riser downtime on Block 2."
        ],
        metrics: [
          { label: "Total Delayed Days", value: "4 Days" },
          { label: "Schedule Health", value: "62/100" },
          { label: "Quality Variance", to: "NCR-401 (Open)" }
        ]
      };
    } else if (msgLower.includes("risk") || msgLower.includes("tomorrow")) {
      replyText = `### Tomorrow's Predicted Risks for ${project.name}:

Based on regional weather forecasting, logistics telemetry, and open quality cases, I predict the following risk levels for tomorrow:

1.  **Cold Joint Formation Risk (72% - HIGH):** If concrete pour is initiated during peak daytime, traffic congestion paired with ambient temperatures of 31°C will cause the concrete to reach its initial set in transit, creating structural defects in Slab 6.
2.  **Structural Integrity Rework Risk (96% - CRITICAL):** Proceeding with concreting without closing **NCR-401** will permanently lock incorrect MEP inserts. Re-drilling toilet columns and sleeves post-curing will compromise the tension steel bars.
3.  **Logistics Supply Interruption Risk (55% - MEDIUM):** OPC cement stocks are currently at critical levels (320 bags available vs 1200 bags required). Any transport dispatch lag tomorrow will halt subsequent floor vertical columns.

**Mitigation Protocol:** Shift concrete pour activities to night schedule, initiate immediate re-layout of sleeves, and lock cement supply priority delivery.`;

      isStructured = true;
      structuredData = {
        recommendations: [
          "Transition to Nighttime Placement Protocol (Confidence: 89%)",
          "Fast-track cement delivery from alternate batch plant"
        ],
        reasoning: [
          "Daytime traffic gridlock blocks concrete mixers.",
          "High ambient temperature speeds up concrete setting rates."
        ]
      };
    } else {
      // General supportive Construction AI prompt response
      replyText = `Hello! I am **Project Pulse AI Core**, your Decision Intelligence assistant for construction project operations. 

I monitor and analyze schedule sequencing, quality inspections, daily progress logs (DPRs), and financial cost leakage across your sites. 

For **${project.name}**, I can help you with:
*   Analyzing **critical path delay causes** and suggesting recovery plans.
*   Evaluating **Work Readiness** metrics for scheduled activities (like columns or slab concreting).
*   Proposing **tactical AI decisions** to optimize your schedule and avoid structural reworks.
*   Generating **executive summaries and progress reports**.
*   Simulating **"what-if" scheduling postponement outcomes**.

How can I assist your project management team today? Let me know if you would like me to predict tomorrow's risks or diagnose Tower A's delays.`;
    }

    res.json({
      reply: replyText,
      text: replyText,
      isStructured,
      structuredData
    });
  });

  // Serve static assets and SPA in production, Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Project Pulse AI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
