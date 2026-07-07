/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TrendingDown, Coins, AlertCircle, ShieldAlert, Sparkles, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { ConstructionProject, CostLeakageResult } from '../types';

interface CostLeakageViewProps {
  project: ConstructionProject;
  triggerRefresh: boolean; // Used to refresh when recommendations are assigned!
}

export default function CostLeakageView({
  project,
  triggerRefresh
}: CostLeakageViewProps) {
  const [leakage, setLeakage] = useState<CostLeakageResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchLeakage = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/projects/${project.id}/cost-leakage`);
        const data = await response.json();
        setLeakage(data);
      } catch (err) {
        console.error("Error fetching cost leakage:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeakage();
  }, [project.id, triggerRefresh]);

  const totalLeakage = leakage 
    ? (leakage.idleLabourCost + leakage.idleEquipmentCost + leakage.reworkCost + leakage.materialWasteCost)
    : 0;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <TrendingDown className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Cost Leakage Tracker
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Monitor and recover daily financial leakages caused by idle manpower, equipment standbys, concrete waste, and rework.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-xs text-blue-700 font-bold self-start md:self-auto">
          <Sparkles className="h-4.5 w-4.5 text-blue-500" />
          <span>Financial Analytics Live</span>
        </div>
      </div>

      {isLoading || !leakage ? (
        <div className="bg-white p-20 rounded-2xl border border-slate-100 text-center space-y-3">
          <div className="h-8 w-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold">Computing standby hire rates and scrap materials reports...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Total daily leakage card bento */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between items-center text-center space-y-6">
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-800 text-sm uppercase">Total Active Daily Leakage</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Computed standby & wastage costs</p>
            </div>

            <div className="h-40 w-40 rounded-full border-8 border-rose-500/30 flex flex-col items-center justify-center space-y-0.5 text-rose-600 bg-rose-50">
              <span className="text-2xl font-black tracking-tighter">₹{(totalLeakage / 1000).toFixed(0)}K</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-rose-500">Loss / Day</span>
            </div>

            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-xs font-semibold text-emerald-700 leading-relaxed w-full flex items-center justify-center space-x-1.5">
              <Coins className="h-4 w-4 text-emerald-500" />
              <span>Recoverable Opportunity: <span className="font-extrabold">₹{(leakage.totalDailySavingsOpportunity / 1000).toFixed(0)}K</span></span>
            </div>
          </div>

          {/* Core leakage vectors bento */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
            <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-3 flex items-center space-x-2">
              <ShieldAlert className="h-4.5 w-4.5 text-rose-500" />
              <span>Real-Time Cost Leakage Categories</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Idle Labor */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Idle Labour Standby</span>
                  <span className="font-mono text-sm font-black text-rose-600">₹{leakage.idleLabourCost.toLocaleString()}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Root Causes</span>
                  <ul className="space-y-0.5 list-disc pl-3.5 text-[11px] text-slate-500 font-semibold leading-relaxed">
                    {leakage.details.idleLabourReasons.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Idle Equipment */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Idle Machinery Standby</span>
                  <span className="font-mono text-sm font-black text-rose-600">₹{leakage.idleEquipmentCost.toLocaleString()}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Root Causes</span>
                  <ul className="space-y-0.5 list-disc pl-3.5 text-[11px] text-slate-500 font-semibold leading-relaxed">
                    {leakage.details.idleEquipmentReasons.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Rework */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Rework & Core Cutting</span>
                  <span className="font-mono text-sm font-black text-rose-600">₹{leakage.reworkCost.toLocaleString()}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Root Causes</span>
                  <ul className="space-y-0.5 list-disc pl-3.5 text-[11px] text-slate-500 font-semibold leading-relaxed">
                    {leakage.details.reworkSources.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Material Waste */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Material Scrap Waste</span>
                  <span className="font-mono text-sm font-black text-rose-600">₹{leakage.materialWasteCost.toLocaleString()}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Root Causes</span>
                  <ul className="space-y-0.5 list-disc pl-3.5 text-[11px] text-slate-500 font-semibold leading-relaxed">
                    {leakage.details.materialWasteSources.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-medium text-slate-600 flex items-start space-x-2.5">
              <AlertCircle className="h-4.5 w-4.5 text-blue-500 flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                By authorising and dispatching recommended AI interventions (like delaying the slab pour or shift re-routing), you can reduce the daily leakage rate and optimize project profit health.
              </p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
