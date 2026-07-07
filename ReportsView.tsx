/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileText, Sparkles, Download, RefreshCw, Calendar, CheckSquare, Layers, AlertTriangle } from 'lucide-react';
import { ConstructionProject, ConstructionReport } from '../types';

interface ReportsViewProps {
  project: ConstructionProject;
}

export default function ReportsView({
  project
}: ReportsViewProps) {
  const [reportType, setReportType] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [report, setReport] = useState<ConstructionReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/reports/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportType })
      });
      const data = await response.json();
      setReport(data);
    } catch (err) {
      console.error("Error generating report:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              AI Report Builder
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Compile field concrete logs, WBS schedules, and safety inspections into a detailed executive summary.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-xs text-blue-700 font-bold self-start md:self-auto">
          <Sparkles className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
          <span>Gemini Report Suite</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Report configuration controller column */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5 self-start">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="font-extrabold text-slate-800 text-sm">Configure Executive Report</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Specify the frequency and metrics focus</p>
          </div>

          <div className="space-y-4">
            {/* Report Type */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Report Interval</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setReportType(type)}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                      reportType === type 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' 
                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Data Inclusions */}
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Metrics to Include</label>
              <div className="space-y-2 pl-0.5">
                {[
                  "Compressive Cube strength curves",
                  "Concrete pouring logs & DPR weather",
                  "Critical path schedule deviations",
                  "Daily cost leakages & waste ratios",
                  "Lessons learned prevention checklists"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-[11px] font-semibold text-slate-600">
                    <CheckSquare className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Generate Trigger */}
            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md shadow-blue-600/10 active:scale-95 transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Synthesizing Construction Logs...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate AI {reportType} Report</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Report Output Area */}
        <div className="lg:col-span-2">
          {!report ? (
            <div className="bg-white p-20 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center space-y-4 h-full">
              <FileText className="h-10 w-10 text-slate-300" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">Report Preview Panel</h4>
                <p className="text-xs text-slate-400 font-medium max-w-sm mx-auto">
                  Configure your report frequency and generate. The Gemini platform will compile structural telemetry logs, safety NCR records, and labor standbys in real-time.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              {/* Report Header */}
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/50">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 bg-blue-50 text-blue-600 border border-blue-150 rounded-full uppercase">
                    {report.type} Executive Summary
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-800 flex items-center space-x-1.5">
                    <span>Generated Report: {report.generatedDate}</span>
                  </h3>
                </div>
                {/* Print/Download Button */}
                <button
                  onClick={() => window.print()}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 py-2 px-3.5 rounded-xl shadow-sm flex items-center justify-center space-x-1.5 self-start sm:self-auto active:scale-95 transition-transform"
                >
                  <Download className="h-4 w-4" />
                  <span>Print Document</span>
                </button>
              </div>

              {/* Report Body Content with stylized typography */}
              <div className="p-6 overflow-y-auto max-h-[500px] space-y-6">
                <div className="prose prose-slate max-w-none text-slate-800 text-xs leading-relaxed space-y-4">
                  {report.content.split('\n\n').map((paragraph, pIdx) => {
                    const cleanP = paragraph.trim();
                    if (!cleanP) return null;

                    // Bullet points list
                    if (cleanP.startsWith('*') || cleanP.startsWith('-')) {
                      return (
                        <ul key={pIdx} className="list-disc pl-5 space-y-1 text-slate-600 font-medium">
                          {cleanP.split('\n').map((line, lIdx) => (
                            <li key={lIdx}>{line.replace(/^[\*\-\s]+/, '')}</li>
                          ))}
                        </ul>
                      );
                    }

                    // Headers
                    if (cleanP.startsWith('###')) {
                      return (
                        <h4 key={pIdx} className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-1.5 mt-5 flex items-center space-x-2">
                          <Layers className="h-4 w-4 text-blue-500" />
                          <span>{cleanP.replace('###', '').trim()}</span>
                        </h4>
                      );
                    }
                    if (cleanP.startsWith('##')) {
                      return (
                        <h3 key={pIdx} className="text-md font-black text-slate-950 uppercase tracking-tight mt-6">
                          {cleanP.replace('##', '').trim()}
                        </h3>
                      );
                    }

                    // Bold highlight blocks
                    if (cleanP.startsWith('**') && cleanP.endsWith('**')) {
                      return (
                        <p key={pIdx} className="font-extrabold text-slate-800 bg-slate-50 border border-slate-150 p-3.5 rounded-xl">
                          {cleanP.replace(/\*\*/g, '')}
                        </p>
                      );
                    }

                    // Standard paragraph
                    return (
                      <p key={pIdx} className="text-slate-600 font-semibold leading-relaxed">
                        {cleanP}
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
