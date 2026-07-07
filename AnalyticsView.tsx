/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { BarChart3, TrendingUp, Sparkles, Layers, ShieldAlert, BadgePercent } from 'lucide-react';
import { ConstructionProject } from '../types';

interface AnalyticsViewProps {
  project: ConstructionProject;
}

export default function AnalyticsView({
  project
}: AnalyticsViewProps) {
  
  // Simulated QC Inspections pass rates (weekly)
  const qcPassRateData = [
    { week: 'Week 1', passRate: 88, target: 95 },
    { week: 'Week 2', passRate: 91, target: 95 },
    { week: 'Week 3', passRate: 89, target: 95 },
    { week: 'Week 4', passRate: 94, target: 95 },
    { week: 'Week 5', passRate: 92, target: 95 },
    { week: 'Week 6', passRate: 97, target: 95 }
  ];

  // Concrete Cube Compressive Strength test results (28-day cure, in N/mm²)
  const compressiveStrengthData = [
    { batch: 'Batch A', strength: 34.2, target: 35 },
    { batch: 'Batch B', strength: 36.8, target: 35 },
    { batch: 'Batch C', strength: 33.1, target: 35 },
    { batch: 'Batch D', strength: 38.5, target: 35 },
    { batch: 'Batch E', strength: 35.4, target: 35 },
    { batch: 'Batch F', strength: 37.1, target: 35 }
  ];

  // Rebar Steel Scrap Rate percentages (monthly)
  const steelScrapData = [
    { month: 'Jan', scrapRate: 5.4, threshold: 4.0 },
    { month: 'Feb', scrapRate: 4.8, threshold: 4.0 },
    { month: 'Mar', scrapRate: 6.1, threshold: 4.0 },
    { month: 'Apr', scrapRate: 4.2, threshold: 4.0 },
    { month: 'May', scrapRate: 3.8, threshold: 4.0 },
    { month: 'Jun', scrapRate: 3.5, threshold: 4.0 }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Predictive Diagnostics Analytics
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Track real-time quality pass metrics, compressive strengths, and structural steel conservation trends.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-xs text-blue-700 font-bold self-start md:self-auto">
          <Sparkles className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
          <span>Analytics Desk Enabled</span>
        </div>
      </div>

      {/* Grid: QC Pass Rates and Compressive Cube strengths */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* QC Inspection Pass Rate */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <div className="space-y-0.5">
              <h3 className="font-extrabold text-slate-800 text-sm">QC Inspection Pass Rate (%)</h3>
              <p className="text-[10px] text-slate-400 font-semibold">Weekly aggregate against target benchmark</p>
            </div>
            <span className="bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">
              Target 95%
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={qcPassRateData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={[80, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', fontSize: '11px' }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <ReferenceLine y={95} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Target Pass Rate', fill: '#3b82f6', fontSize: 10, position: 'top', fontWeight: 'bold' }} />
                <Line 
                  type="monotone" 
                  name="QC Pass Rate %" 
                  dataKey="passRate" 
                  stroke="#ef4444" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Concrete Compressive Strength */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <div className="space-y-0.5">
              <h3 className="font-extrabold text-slate-800 text-sm">Concrete Compressive Strength (N/mm²)</h3>
              <p className="text-[10px] text-slate-400 font-semibold">28-day concrete cube crush test values</p>
            </div>
            <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">
              Target M35
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compressiveStrengthData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="batch" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 45]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', fontSize: '11px' }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <ReferenceLine y={35} stroke="#10b981" strokeDasharray="4 4" label={{ value: 'M35 Strength Target', fill: '#10b981', fontSize: 10, position: 'top', fontWeight: 'bold' }} />
                <Bar name="Cylinder Compressive Strength" dataKey="strength" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Monthly Rebar scrap rate trend (Area Chart) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
          <div className="space-y-0.5">
            <h3 className="font-extrabold text-slate-800 text-sm">Steel Rebar Conservation Index (Scrap %)</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Track monthly rebar cut waste percentages against strict conservation thresholds</p>
          </div>
          <span className="bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">
            Ceiling 4.0%
          </span>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={steelScrapData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScrap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 8]} stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', fontSize: '11px' }}
              />
              <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
              <ReferenceLine y={4} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Waste Limit ceiling (4.0%)', fill: '#ef4444', fontSize: 10, position: 'top', fontWeight: 'bold' }} />
              <Area 
                type="monotone" 
                name="Actual Rebar Scrap Rate (%)" 
                dataKey="scrapRate" 
                stroke="#3b82f6" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorScrap)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
