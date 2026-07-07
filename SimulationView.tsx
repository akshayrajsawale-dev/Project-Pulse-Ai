/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Play, Sparkles, AlertCircle, RefreshCw, Layers, Calendar, DollarSign, Users, ShieldAlert } from 'lucide-react';
import { ConstructionProject, Activity, SimulationResult } from '../types';

interface SimulationViewProps {
  project: ConstructionProject;
  activities: Activity[];
}

export default function SimulationView({
  project,
  activities
}: SimulationViewProps) {
  const [actionToSimulate, setActionToSimulate] = useState('Postpone 6th Floor Slab Pour');
  const [daysToPostpone, setDaysToPostpone] = useState(2);
  const [selectedActivityId, setSelectedActivityId] = useState('act-108');
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionToSimulate, daysToPostpone, selectedActivityId })
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error("Error running schedule simulation:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'Critical':
      case 'High':
        return 'text-rose-600 bg-rose-50 border-rose-100';
      case 'Medium':
        return 'text-amber-600 bg-amber-50 border-amber-100';
      default:
        return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Play className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              AI Simulation Engine
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Simulate the schedule, financial, and manpower impacts of delaying or re-sequencing critical path vertical slab activities.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-xs text-blue-700 font-bold self-start md:self-auto">
          <Sparkles className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
          <span>Gemini-Powered Simulation Ready</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Form Column */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5 self-start">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="font-extrabold text-slate-800 text-sm">Configure What-If Scenario</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Enter details of the schedule adjustment to test</p>
          </div>

          <form onSubmit={handleSimulate} className="space-y-4">
            {/* Target Activity */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Target Activity</label>
              <select
                value={selectedActivityId}
                onChange={(e) => {
                  setSelectedActivityId(e.target.value);
                  const matched = activities.find(a => a.id === e.target.value);
                  if (matched) setActionToSimulate(`Postpone ${matched.name}`);
                }}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
              >
                {activities.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            {/* Action Description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Proposed Action</label>
              <input
                type="text"
                value={actionToSimulate}
                onChange={(e) => setActionToSimulate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
                placeholder="e.g. Delay Concrete Slab 6 Pouring"
                required
              />
            </div>

            {/* Postponement Duration */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Postponement Duration</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={daysToPostpone}
                  onChange={(e) => setDaysToPostpone(Number(e.target.value))}
                  className="flex-1 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
                  required
                />
                <span className="text-xs font-bold text-slate-500">Days</span>
              </div>
            </div>

            {/* Run simulation CTA */}
            <button
              type="submit"
              disabled={isSimulating}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md shadow-blue-600/10 active:scale-95 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isSimulating ? (
                <>
                  <div className="h-4.5 w-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Computing Multi-Risk Impact...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-white text-white" />
                  <span>Simulate Scheduling Impact</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {!result ? (
            <div className="bg-white p-20 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center space-y-4 h-full">
              <Sparkles className="h-10 w-10 text-slate-300 animate-pulse" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">Simulation Engine Standing By</h4>
                <p className="text-xs text-slate-400 font-medium max-w-sm mx-auto">
                  Configure a scheduling postponement action and trigger the simulation to compute real-time structural risk levels, cost leakages and mitigation plans.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Primary Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Delay Impact days */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Critical Path Delay</span>
                    <span className="text-3xl font-black text-rose-600 block mt-1.5">+{result.delayImpactDays} Days</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2 block font-semibold flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Estimated schedule impact</span>
                  </span>
                </div>

                {/* Cost Impact */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Cost Standby Loss</span>
                    <span className="text-3xl font-black text-rose-600 block mt-1.5">₹{result.costImpactINR.toLocaleString()}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2 block font-semibold flex items-center space-x-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    <span>Standby equipment & labour</span>
                  </span>
                </div>

                {/* Risk Factor */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Risk Level Compute</span>
                    <span className={`text-xl font-extrabold block px-3 py-1 rounded-full uppercase text-center mt-2 border ${getRiskColor(result.riskFactor)}`}>
                      {result.riskFactor} Risk
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2 block font-semibold flex items-center space-x-1">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Safety & contractual hazard</span>
                  </span>
                </div>

              </div>

              {/* Labor impact details */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center space-x-2">
                  <Users className="h-4.5 w-4.5 text-blue-500" />
                  <span>Manpower & Work Force Allocation Impact</span>
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  {result.labourImpactDesc}
                </p>
              </div>

              {/* Optimal Mitigation Plan Steps */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-50 pb-3">
                  <RefreshCw className="h-4 w-4 text-emerald-500 animate-spin-slow" />
                  <span>AI Alternate Schedule Optimization Plan</span>
                </h4>

                <div className="space-y-3.5 pl-0.5">
                  {result.alternativePlan.map((step, idx) => (
                    <div key={idx} className="flex items-start space-x-3 text-xs text-slate-700 font-medium leading-relaxed">
                      <div className="bg-emerald-50 text-emerald-600 h-5 w-5 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-[10px] border border-emerald-100">
                        {idx + 1}
                      </div>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
