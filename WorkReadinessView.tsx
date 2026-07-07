/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Layers, 
  FileCheck, 
  Package, 
  Users, 
  Wrench, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { ConstructionProject, Activity, WorkReadinessChecklist } from '../types';

interface WorkReadinessViewProps {
  project: ConstructionProject;
  activities: Activity[];
}

export default function WorkReadinessView({
  project,
  activities
}: WorkReadinessViewProps) {
  const [selectedActId, setSelectedActId] = useState<string>('act-105');
  const [checklist, setChecklist] = useState<WorkReadinessChecklist | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch the work readiness checklist for the activity
  useEffect(() => {
    const fetchChecklist = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/projects/${project.id}/work-readiness/${selectedActId}`);
        const data = await response.json();
        setChecklist(data);
      } catch (err) {
        console.error("Error fetching work readiness checklist:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchChecklist();
  }, [selectedActId, project.id]);

  const getStatusIcon = (status: boolean) => {
    return status 
      ? <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
      : <XCircle className="h-5 w-5 text-rose-500 flex-shrink-0" />;
  };

  const getProgressColorClass = (score: number) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-rose-600 bg-rose-50 border-rose-100';
  };

  const getReadinessProgressBarColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <CheckSquare className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Work Readiness Centre
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Evaluate drawing, material, labor, and consultant clearances prior to structural handoffs.
          </p>
        </div>

        {/* Activity Selector */}
        <div className="flex items-center space-x-3 self-start md:self-auto">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Activity:</span>
          <select
            value={selectedActId}
            onChange={(e) => setSelectedActId(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2 px-3 pr-8 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer appearance-none"
          >
            {activities.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading || !checklist ? (
        <div className="bg-white p-20 rounded-2xl border border-slate-100 text-center space-y-3">
          <div className="h-8 w-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold">Scanning field logistics and drawing databases...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Readiness Score circular badge bento */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between items-center text-center space-y-6">
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-slate-800 tracking-tight text-sm uppercase">Total Work Readiness Score</h3>
              <p className="text-[10px] text-slate-400 font-semibold">Calculated safety, rebar, drawing, and logistics composite</p>
            </div>

            {/* Circular Gauge */}
            <div className={`h-40 w-40 rounded-full border-8 flex flex-col items-center justify-center space-y-0.5 ${getProgressColorClass(checklist.overallReadiness)}`}>
              <span className="text-4xl font-black tracking-tighter">{checklist.overallReadiness}%</span>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500">Readiness</span>
            </div>

            {/* Readiness analysis description */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-medium text-slate-600 leading-relaxed max-w-sm">
              {checklist.overallReadiness === 100 ? (
                <p className="text-emerald-700 font-bold">
                  ✓ Excellent! This activity has cleared all logistics, drawings, and quality checks. Proceed with pour card dispatch.
                </p>
              ) : checklist.overallReadiness >= 80 ? (
                <p className="text-slate-600">
                  ⚠ Minor logistics or approvals pending, but overall safety is assured. Clear notes before concrete batching is triggered.
                </p>
              ) : (
                <p className="text-rose-700 font-bold">
                  ✖ BLOCKED! Critical path items are un-cleared. Moving ahead will lock defects and violate QA regulations.
                </p>
              )}
            </div>
          </div>

          {/* Checklist items list */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
            <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-3 flex items-center space-x-2">
              <Layers className="h-4.5 w-4.5 text-blue-500" />
              <span>Logistics & Compliance Checklist Details</span>
            </h3>

            <div className="space-y-4.5 divide-y divide-slate-100">
              
              {/* Drawings Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-1.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-blue-50 text-blue-600 p-2 rounded-xl mt-0.5 border border-blue-100">
                    <FileCheck className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Approved Workshop Drawings</span>
                    <p className="text-xs font-bold text-slate-800">Structural & Architectural Coordination</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.drawingsNotes}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.drawingsApproved)}
              </div>

              {/* Material Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-3.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-indigo-50 text-indigo-600 p-2 rounded-xl mt-0.5 border border-indigo-100">
                    <Package className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Material Procurement & Stocking</span>
                    <p className="text-xs font-bold text-slate-800">Cement & Structural Concrete Mix availability</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.materialNotes}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.materialAvailable)}
              </div>

              {/* Labour Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-3.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-amber-50 text-amber-600 p-2 rounded-xl mt-0.5 border border-amber-100">
                    <Users className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Site Labour Mobilization</span>
                    <p className="text-xs font-bold text-slate-800">Skilled bar binders, shuttering carpenters, and pour gangs</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.labourNotes}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.labourMobilized)}
              </div>

              {/* Equipment Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-3.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl mt-0.5 border border-emerald-100">
                    <Wrench className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Plant & Heavy Equipment</span>
                    <p className="text-xs font-bold text-slate-800">Vibrators, Tower crane staging, power backups</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.equipmentNotes}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.equipmentReady)}
              </div>

              {/* QA Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-3.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-rose-50 text-rose-600 p-2 rounded-xl mt-0.5 border border-rose-100">
                    <CheckSquare className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Internal QA/QC Approval</span>
                    <p className="text-xs font-bold text-slate-800">Pre-pour checks and non-conformance closure status</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.qaNotes}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.qaApproved)}
              </div>

              {/* Consultant Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-3.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-slate-50 text-slate-600 p-2 rounded-xl mt-0.5 border border-slate-200">
                    <FileCheck className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">External Consultant Clearance</span>
                    <p className="text-xs font-bold text-slate-800">Client representative and Architect sign-off</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.consultantApproved}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.consultantApproved)}
              </div>

              {/* Safety Checklist Item */}
              <div className="flex items-start justify-between gap-4 pt-3.5">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-red-50 text-red-600 p-2 rounded-xl mt-0.5 border border-red-100">
                    <CheckSquare className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">HSE Safety Clearance</span>
                    <p className="text-xs font-bold text-slate-800">Scaffolding stability, lifelines, mesh, helmets</p>
                    <p className="text-xs text-slate-500 font-medium">{checklist.safetyNotes}</p>
                  </div>
                </div>
                {getStatusIcon(checklist.safetyCleared)}
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}
