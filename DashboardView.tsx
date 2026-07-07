/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  Clock, 
  Wallet, 
  Users, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingDown,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar 
} from 'recharts';
import { ConstructionProject, AIRecommendation, Alert } from '../types';

interface DashboardViewProps {
  project: ConstructionProject;
  recommendations: AIRecommendation[];
  alerts: Alert[];
  onAssignRecommendation: (id: string, assignee: string) => Promise<void>;
  onNavigateToView: (view: string) => void;
}

export default function DashboardView({
  project,
  recommendations,
  alerts,
  onAssignRecommendation,
  onNavigateToView
}: DashboardViewProps) {
  const [assigningId, setAssigningId] = useState<string | null>(null);

  // Mock historical trend data for this project
  const trendData = [
    { week: 'Wk 22', Health: project.metrics.healthScore - 6, Schedule: project.metrics.scheduleScore - 4, Quality: project.metrics.qualityScore + 3, Cost: project.metrics.costScore - 2 },
    { week: 'Wk 23', Health: project.metrics.healthScore - 4, Schedule: project.metrics.scheduleScore - 2, Quality: project.metrics.qualityScore + 1, Cost: project.metrics.costScore - 1 },
    { week: 'Wk 24', Health: project.metrics.healthScore - 2, Schedule: project.metrics.scheduleScore - 1, Quality: project.metrics.qualityScore, Cost: project.metrics.costScore },
    { week: 'Wk 25', Health: project.metrics.healthScore - 3, Schedule: project.metrics.scheduleScore - 5, Quality: project.metrics.qualityScore - 2, Cost: project.metrics.costScore - 3 },
    { week: 'Wk 26', Health: project.metrics.healthScore - 1, Schedule: project.metrics.scheduleScore - 3, Quality: project.metrics.qualityScore - 1, Cost: project.metrics.costScore - 1 },
    { week: 'Current', Health: project.metrics.healthScore, Schedule: project.metrics.scheduleScore, Quality: project.metrics.qualityScore, Cost: project.metrics.costScore }
  ];

  const resourceData = [
    { craft: 'Carpenters', allocated: 45, demand: 50 },
    { craft: 'Rebar Binders', allocated: 38, demand: 55 }, // High gap in Binders
    { craft: 'Concrete Pourers', allocated: 22, demand: 25 },
    { craft: 'MEP Technicians', allocated: 15, demand: 25 }, // High gap in MEP
    { craft: 'Safety Officers', allocated: 6, demand: 6 },
    { craft: 'Supervisors', allocated: 12, demand: 12 }
  ];

  const handleAssign = async (recId: string) => {
    setAssigningId(recId);
    // Dynamic role mapping based on recommendation priority
    const role = recId === 'rec-801' ? 'QA/QC Engineer' : 'Planning Engineer';
    await onAssignRecommendation(recId, role);
    setAssigningId(null);
  };

  const activeAlerts = alerts.filter(a => !a.actionTaken);

  // Health Score Color Utility
  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getScoreProgressColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Welcome & High Level Metrics Grid */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
            Site Intelligence Dashboard
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            Project: <span className="font-semibold text-slate-700">{project.name}</span> &bull; {project.location}
          </p>
        </div>
        <div className="flex items-center space-x-3 bg-blue-50/50 border border-blue-100 rounded-xl px-4 py-2 text-xs text-blue-700 font-semibold self-start md:self-auto">
          <Sparkles className="h-4 w-4 animate-pulse text-blue-500" />
          <span>Continuous AI Risk Scanning Live</span>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Overall Health Card */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Health Score</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-blue-600">
                {project.metrics.healthScore}<span className="text-sm text-slate-400 font-normal">/100</span>
              </span>
              <span className="text-green-500 text-xs font-bold mb-1">↑ 2.4%</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-1000"
                style={{ width: `${project.metrics.healthScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Schedule Metric Card */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-slate-800">
                {project.metrics.scheduleScore}<span className="text-sm text-slate-400 font-normal">%</span>
              </span>
              <span className="text-red-500 text-xs font-bold mb-1">↓ 0.8%</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-1000"
                style={{ width: `${project.metrics.scheduleScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quality Metric Card */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quality</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-slate-800">
                {project.metrics.qualityScore}<span className="text-sm text-slate-400 font-normal">%</span>
              </span>
              <span className="text-slate-400 text-xs font-bold mb-1">--</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 transition-all duration-1000"
                style={{ width: `${project.metrics.qualityScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cost Score Card */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cost Score</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-slate-800">
                {project.metrics.costScore}<span className="text-sm text-slate-400 font-normal">%</span>
              </span>
              <span className="text-green-500 text-xs font-bold mb-1">↑ 1.1%</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-1000"
                style={{ width: `${project.metrics.costScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Resource Allocation Score */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resources</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-slate-800">
                {project.metrics.resourceScore}<span className="text-sm text-slate-400 font-normal">%</span>
              </span>
              <span className="text-red-500 text-xs font-bold mb-1">↓ 5.2%</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-rose-500 transition-all duration-1000"
                style={{ width: `${project.metrics.resourceScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Weekly Trend & Resource allocations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Weekly Trends */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800 tracking-tight">Project Health & Schedule Trends</h3>
              <p className="text-xs text-slate-400 font-medium">6-week construction efficiency telemetry</p>
            </div>
            <div className="flex items-center space-x-4 text-xs font-semibold text-slate-500">
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <span>Health</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>Schedule</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>Quality</span>
              </div>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSchedule" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} />
                <YAxis domain={[40, 100]} stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                  labelStyle={{ fontWeight: 'bold', color: '#38bdf8' }}
                />
                <Area type="monotone" dataKey="Health" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHealth)" />
                <Area type="monotone" dataKey="Schedule" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorSchedule)" />
                <Area type="monotone" dataKey="Quality" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorQuality)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Demand Gap Analysis */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 tracking-tight mb-1">Labour Demand Gap Analysis</h3>
            <p className="text-xs text-slate-400 font-medium mb-6">Current allocation vs mobilization target</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resourceData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="craft" stroke="#94a3b8" fontSize={10} fontWeight={600} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} fontWeight={600} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                  />
                  <Bar dataKey="allocated" fill="#3b82f6" name="Allocated" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="demand" fill="#cbd5e1" name="Target Demand" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-start space-x-2.5 mt-2">
            <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="font-medium leading-relaxed">
              <strong>Rebar binding</strong> is experiencing a <strong>25% shortage</strong>, delaying critical reinforcements in Tower A.
            </p>
          </div>
        </div>
      </div>

      {/* Bento Bottom: Top 3 AI Decisions & Critical Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 3 AI Decisions */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <h2 className="font-bold flex items-center gap-2 text-slate-850">
              <Sparkles className="w-5 h-5 text-blue-600" />
              Top 3 AI Recommended Decisions
            </h2>
            <span 
              onClick={() => onNavigateToView('decision-centre')}
              className="text-xs font-semibold text-blue-600 underline cursor-pointer"
            >
              View All Recommendations
            </span>
          </div>

          <div className="p-4 space-y-3">
            {recommendations.slice(0, 3).map((rec) => (
              <div 
                key={rec.id}
                className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-150"
              >
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center space-x-2.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider uppercase border ${
                      rec.priority === 'Critical' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                      rec.priority === 'High' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-blue-50 text-blue-600 border-blue-100'
                    }`}>
                      {rec.priority} Priority
                    </span>
                    <span className="text-[11px] text-blue-600 font-bold">
                      Confidence: {rec.confidence}%
                    </span>
                    {rec.status === 'Assigned' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-200 text-slate-700 border border-slate-300">
                        Active Directive
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 leading-snug">{rec.recommendation}</h4>
                  <p className="text-xs text-slate-600 font-medium max-w-2xl leading-relaxed">
                    <span className="font-bold text-slate-700">Evidence:</span> {rec.evidence}
                  </p>
                  <div className="flex items-center space-x-4 text-xs font-semibold text-slate-500">
                    <span>Est. Savings: <span className="text-emerald-600 font-extrabold">{rec.estimatedSavings}</span></span>
                    {rec.assignedTo && (
                      <span className="text-slate-400">Assigned: {rec.assignedTo} ({rec.assignedDate})</span>
                    )}
                  </div>
                </div>

                <div className="w-full md:w-auto self-end md:self-center flex-shrink-0">
                  {rec.status === 'Assigned' ? (
                    <button 
                      disabled
                      className="w-full md:w-auto bg-slate-100 text-slate-400 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-slate-400" />
                      <span>Assigned Directive</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleAssign(rec.id)}
                      disabled={assigningId !== null}
                      className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm active:scale-95 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      {assigningId === rec.id ? (
                        <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>Accept & Notify Team</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="flex-1 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-850 tracking-tight">Active Critical Site Alerts</h3>
              <p className="text-xs text-slate-400 font-medium">Real-time deviations requiring action</p>
            </div>

            <div className="p-4 space-y-3 max-h-[280px] overflow-y-auto pr-1 flex-1">
              {activeAlerts.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">All active system alerts mitigated!</p>
                </div>
              ) : (
                activeAlerts.map((alert) => (
                  <div 
                    key={alert.id}
                    className={`p-3.5 rounded-xl border flex items-start space-x-3 transition-colors ${
                      alert.severity === 'Critical' ? 'bg-rose-50/50 border-rose-100' :
                      alert.severity === 'Warning' ? 'bg-amber-50/50 border-amber-100' :
                      'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <AlertCircle className={`h-4.5 w-4.5 mt-0.5 flex-shrink-0 ${
                      alert.severity === 'Critical' ? 'text-rose-500' :
                      alert.severity === 'Warning' ? 'text-amber-500' :
                      'text-slate-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 leading-snug">{alert.message}</p>
                      <div className="flex items-center space-x-2 mt-1.5 text-[10px] font-bold text-slate-400">
                        <span className="uppercase">{alert.type}</span>
                        <span>&bull;</span>
                        <span>{alert.time}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50">
            <button 
              onClick={() => onNavigateToView('chat-assistant')}
              className="w-full bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span>Consult Pulse AI Core</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
