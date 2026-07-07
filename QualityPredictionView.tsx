/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, AlertCircle, Info, Sparkles, CheckSquare } from 'lucide-react';
import { ConstructionProject, QualityPredictionItem } from '../types';

interface QualityPredictionViewProps {
  project: ConstructionProject;
}

export default function QualityPredictionView({
  project
}: QualityPredictionViewProps) {
  const [predictions, setPredictions] = useState<QualityPredictionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchPredictions = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/projects/${project.id}/quality-predictions`);
        const data = await response.json();
        setPredictions(data);
      } catch (err) {
        console.error("Error fetching quality predictions:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPredictions();
  }, [project.id]);

  const getRiskBadgeColor = (probability: number) => {
    if (probability >= 75) return 'bg-rose-50 text-rose-600 border border-rose-200 animate-pulse';
    if (probability >= 50) return 'bg-amber-50 text-amber-600 border border-amber-200';
    return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
  };

  const getProgressBarColorClass = (probability: number) => {
    if (probability >= 75) return 'bg-rose-500';
    if (probability >= 50) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Quality Defect Predictor
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Evaluate probabilities of structural deviations (honeycombing, cold joints, cracks) based on local concrete batch reports.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-xs text-blue-700 font-bold self-start md:self-auto">
          <Sparkles className="h-4.5 w-4.5 text-blue-500" />
          <span>Real-time QA Core Scanned</span>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white p-20 rounded-2xl border border-slate-100 text-center space-y-3">
          <div className="h-8 w-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold">Scrutinizing compressive strength history and placement temperatures...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {predictions.map((pred) => (
            <div 
              key={pred.defectType} 
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow duration-200"
            >
              <div className="space-y-4">
                {/* Header: Title and risk */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <h3 className="font-extrabold text-slate-800 text-sm">{pred.defectType} Risk</h3>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getRiskBadgeColor(pred.probability)}`}>
                    {pred.probability}% Probability
                  </span>
                </div>

                {/* Meter gauge */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>Defect Risk Probability Meter</span>
                    <span>{pred.probability}% Risk</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${getProgressBarColorClass(pred.probability)}`}
                      style={{ width: `${pred.probability}%` }}
                    />
                  </div>
                </div>

                {/* Primary Causes list */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider flex items-center space-x-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Telemetry Diagnostics (Root Causes)</span>
                  </span>
                  <ul className="space-y-1 list-disc pl-4 text-slate-600 text-xs font-semibold">
                    {pred.primaryCauses.map((cause, idx) => (
                      <li key={idx} className="leading-relaxed">{cause}</li>
                    ))}
                  </ul>
                </div>

                {/* Prevention checklist */}
                <div className="space-y-2.5 pt-3 border-t border-slate-50">
                  <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider flex items-center space-x-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Recommended Prevention Checklist</span>
                  </span>
                  <div className="space-y-1.5 pl-0.5">
                    {pred.preventionPlan.map((plan, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700 font-medium leading-relaxed">
                        <CheckSquare className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{plan}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
