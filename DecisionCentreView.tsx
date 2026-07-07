/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  BrainCircuit, 
  ArrowUpRight, 
  User, 
  Calendar, 
  Info, 
  CheckCircle2, 
  AlertTriangle,
  Flame,
  Zap,
  DollarSign
} from 'lucide-react';
import { ConstructionProject, AIRecommendation } from '../types';

interface DecisionCentreViewProps {
  project: ConstructionProject;
  recommendations: AIRecommendation[];
  onAssignRecommendation: (id: string, assignee: string) => Promise<void>;
}

export default function DecisionCentreView({
  project,
  recommendations,
  onAssignRecommendation
}: DecisionCentreViewProps) {
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<{ [key: string]: string }>({
    'rec-801': 'QA/QC Engineer',
    'rec-802': 'Project Manager',
    'rec-803': 'Planning Engineer'
  });

  const roles = [
    'Admin',
    'Project Director',
    'Project Manager',
    'Planning Engineer',
    'QA/QC Engineer',
    'Site Engineer'
  ];

  const handleAssign = async (recId: string) => {
    setAssigningId(recId);
    const assignee = selectedRole[recId] || 'Project Manager';
    await onAssignRecommendation(recId, assignee);
    setAssigningId(null);
  };

  const getPriorityBadgeClass = (priority: string) => {
    switch(priority) {
      case 'Critical':
        return 'bg-rose-50 text-rose-600 border border-rose-200';
      case 'High':
        return 'bg-amber-50 text-amber-600 border border-amber-200';
      case 'Medium':
        return 'bg-blue-50 text-blue-600 border border-blue-200';
      default:
        return 'bg-slate-50 text-slate-500 border border-slate-200';
    }
  };

  const activeRecommendations = recommendations.filter(r => r.status === 'Proposed');
  const assignedRecommendations = recommendations.filter(r => r.status === 'Assigned');

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <BrainCircuit className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Daily Decision Centre
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Convert prescriptive AI risk diagnostics into active site engineering directives.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-xs text-emerald-700 font-bold self-start md:self-auto">
          <Zap className="h-4.5 w-4.5 text-emerald-500 animate-bounce" />
          <span>Site Performance Optimized by AI</span>
        </div>
      </div>

      {/* Grid: Proposed (Unassigned) Decisions vs Active Directives */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Proposed AI Interventions Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center space-x-2 pb-2">
            <Sparkles className="h-5 w-5 text-blue-500 animate-pulse" />
            <h3 className="font-extrabold text-slate-800 tracking-tight">Active AI Prescriptions</h3>
            <span className="bg-blue-100 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-bold">
              {activeRecommendations.length} Proposed
            </span>
          </div>

          {activeRecommendations.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-150 border-dashed text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
              <div>
                <h4 className="font-bold text-slate-800">All Site Bottlenecks Mitigated</h4>
                <p className="text-xs text-slate-400 font-medium max-w-sm mx-auto mt-1">
                  You have authorized and dispatched all prescriptive interventions. The site scores are optimized.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {activeRecommendations.map((rec) => (
                <div 
                  key={rec.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200"
                >
                  <div className="p-5 space-y-4">
                    {/* Header: Title and confidence */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-50 pb-3">
                      <div className="space-y-1">
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getPriorityBadgeClass(rec.priority)}`}>
                          {rec.priority} PRIORITY
                        </span>
                        <h4 className="font-extrabold text-slate-800 text-md">{rec.recommendation}</h4>
                      </div>
                      <div className="flex items-center space-x-1.5 self-start md:self-auto">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Confidence</span>
                        <span className="text-sm font-extrabold text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded-lg border border-blue-100">
                          {rec.confidence}%
                        </span>
                      </div>
                    </div>

                    {/* Evidence and Rationale */}
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-start space-x-3">
                      <Info className="h-4.5 w-4.5 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Reasoning & Telemetry Evidence</span>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                          {rec.evidence}
                        </p>
                      </div>
                    </div>

                    {/* Footer: Financial & Assign form */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      <div className="flex items-center space-x-2">
                        <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg border border-emerald-100">
                          <DollarSign className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Estimated Savings Opportunity</span>
                          <span className="text-sm font-extrabold text-emerald-600">{rec.estimatedSavings} Net Saved</span>
                        </div>
                      </div>

                      {/* Role selection dropdown & Dispatch CTA */}
                      <div className="flex items-center space-x-2 self-stretch sm:self-auto">
                        <div className="relative flex-1 sm:flex-none">
                          <select
                            value={selectedRole[rec.id] || 'Project Manager'}
                            onChange={(e) => setSelectedRole({ ...selectedRole, [rec.id]: e.target.value })}
                            className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl py-2 px-3 pr-8 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer appearance-none"
                          >
                            {roles.map((role) => (
                              <option key={role} value={role}>{role}</option>
                            ))}
                          </select>
                          <ChevronDownIcon className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                        </div>

                        <button
                          onClick={() => handleAssign(rec.id)}
                          disabled={assigningId !== null}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold py-2 px-4 rounded-xl shadow-md shadow-blue-600/10 active:scale-95 transition-all flex items-center justify-center space-x-1"
                        >
                          {assigningId === rec.id ? (
                            <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" />
                          )}
                          <span>Dispatch</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dispatched Directives Sidebar list */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-2">
            <CheckCircle2 className="h-5 w-5 text-slate-400" />
            <h3 className="font-extrabold text-slate-800 tracking-tight">Dispatched Directives</h3>
            <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-bold">
              {assignedRecommendations.length} Active
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-4">
            {assignedRecommendations.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <AlertTriangle className="h-10 w-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-400 font-semibold">No operational directives dispatched yet.</p>
              </div>
            ) : (
              <div className="space-y-4 divide-y divide-slate-100">
                {assignedRecommendations.map((rec, index) => (
                  <div key={rec.id} className={`space-y-2.5 ${index > 0 ? 'pt-4' : ''}`}>
                    <div className="flex items-center justify-between">
                      <span className="bg-slate-100 text-slate-700 text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide border border-slate-200">
                        Directive Dispatched
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{rec.assignedDate}</span>
                      </span>
                    </div>
                    <h5 className="font-bold text-slate-800 text-xs leading-relaxed">{rec.recommendation}</h5>
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-600">
                      <User className="h-3.5 w-3.5 text-blue-500" />
                      <span>Assigned Executor: <span className="font-bold text-slate-700">{rec.assignedTo}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// Chevron Helper Inline component
function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      strokeWidth={2.5} 
      stroke="currentColor" 
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
  );
}
