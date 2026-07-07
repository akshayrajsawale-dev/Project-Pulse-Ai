/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert, Sparkles, AlertCircle, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ConstructionProject, DelayPredictionResult } from '../types';

interface DelayPredictionViewProps {
  project: ConstructionProject;
}

export default function DelayPredictionView({
  project
}: DelayPredictionViewProps) {
  const [prediction, setPrediction] = useState<DelayPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchPrediction = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/projects/${project.id}/delay-prediction`);
        const data = await response.json();
        setPrediction(data);
      } catch (err) {
        console.error("Error fetching delay prediction:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrediction();
  }, [project.id]);

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'High':
        return 'bg-rose-50 text-rose-600 border border-rose-100';
      case 'Medium':
        return 'bg-amber-50 text-amber-600 border border-amber-100';
      default:
        return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-rose-600 bg-rose-50 border-rose-200';
    if (score >= 40) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  };

  const getProgressColor = (score: number) => {
    if (score >= 70) return 'bg-rose-500';
    if (score >= 40) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Clock className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Delay Prediction Engine
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Evaluate daily schedule risks, weather impacts, and concrete supply bottlenecks to forecast critical path lag.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-xs text-blue-700 font-bold self-start md:self-auto">
          <Sparkles className="h-4.5 w-4.5 text-blue-500" />
          <span>Predictive AI Enabled</span>
        </div>
      </div>

      {isLoading || !prediction ? (
        <div className="bg-white p-20 rounded-2xl border border-slate-100 text-center space-y-3">
          <div className="h-8 w-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold">Running CPM schedule algorithms and logistics simulation...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Risk gauge circular bento */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between items-center text-center space-y-6">
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-800 text-sm uppercase">Slippage Probability</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Critical path handoff delay risk</p>
            </div>

            <div className={`h-40 w-40 rounded-full border-8 flex flex-col items-center justify-center space-y-0.5 ${getScoreColor(prediction.delayProbability)}`}>
              <span className="text-4xl font-black tracking-tighter">{prediction.delayProbability}%</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Delay Risk</span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-semibold text-slate-600 leading-relaxed w-full">
              <span>Potential schedule impact: <span className="text-rose-600 font-extrabold">{prediction.potentialDelayDays} working days</span></span>
            </div>
          </div>

          {/* Sub risk category indicators */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
            <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-3 flex items-center space-x-2">
              <ShieldAlert className="h-4.5 w-4.5 text-blue-500" />
              <span>Multi-Risk Vectors Checklist</span>
            </h3>

            <div className="space-y-4">
              {/* Weather */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800">Weather Risk</span>
                  <span className="text-[10px] text-slate-400 block font-semibold">Monsoon precipitation forecast</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${getRiskBadgeColor(prediction.weatherRisk)}`}>
                  {prediction.weatherRisk}
                </span>
              </div>

              {/* Labour */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800">Labour Deficit Risk</span>
                  <span className="text-[10px] text-slate-400 block font-semibold">25% specialist rebar binding shortfall</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${getRiskBadgeColor(prediction.labourRisk)}`}>
                  {prediction.labourRisk}
                </span>
              </div>

              {/* Material */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800">Material Ingress Risk</span>
                  <span className="text-[10px] text-slate-400 block font-semibold">OPC cement critical inventory limits</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${getRiskBadgeColor(prediction.materialRisk)}`}>
                  {prediction.materialRisk}
                </span>
              </div>

              {/* Inspections */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800">QA/QC Inspection Handoff</span>
                  <span className="text-[10px] text-slate-400 block font-semibold">Pre-pour checks block (NCR-401 Open)</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${getRiskBadgeColor(prediction.inspectionRisk)}`}>
                  {prediction.inspectionRisk}
                </span>
              </div>
            </div>
          </div>

          {/* Causes and Recovery plan Column */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-3 flex items-center space-x-2">
                <AlertCircle className="h-4.5 w-4.5 text-rose-500" />
                <span>Primary Delay Root Causes</span>
              </h3>
              
              <div className="space-y-2.5">
                {prediction.topCauses.map((cause, idx) => (
                  <div key={idx} className="flex items-start space-x-2.5 text-xs text-slate-600 font-semibold leading-relaxed">
                    <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>{cause}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4 space-y-2.5">
              <span className="text-[10px] uppercase font-bold text-emerald-600 block tracking-wider flex items-center space-x-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>AI Schedule Recovery Protocols</span>
              </span>
              <div className="space-y-2 pl-0.5">
                {prediction.recoveryPlan.map((rec, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700 font-medium leading-relaxed">
                    <RefreshCw className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0 mt-0.5 animate-spin-slow" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
