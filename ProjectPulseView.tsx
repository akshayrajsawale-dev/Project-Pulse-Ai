/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Briefcase, 
  Calendar, 
  Wrench, 
  Layers, 
  Package, 
  Clock, 
  ArrowUpRight, 
  AlertTriangle, 
  CheckCircle2, 
  Search,
  Filter
} from 'lucide-react';
import { ConstructionProject, Activity, InventoryItem, EquipmentItem, DPR } from '../types';

interface ProjectPulseViewProps {
  project: ConstructionProject;
  activities: Activity[];
  inventory: InventoryItem[];
  equipment: EquipmentItem[];
  dprs: DPR[];
}

export default function ProjectPulseView({
  project,
  activities,
  inventory,
  equipment,
  dprs
}: ProjectPulseViewProps) {
  const [activeTab, setActiveTab] = useState<'activities' | 'inventory' | 'equipment' | 'dpr'>('activities');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredActivities = activities.filter(act => 
    act.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    act.wbsCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredInventory = inventory.filter(inv =>
    inv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredEquipment = equipment.filter(eq =>
    eq.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Status Indicator Utilities
  const getProgressColorClass = (progress: number, planned: number) => {
    if (progress >= planned) return 'bg-emerald-500';
    if (progress >= planned - 15) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getInventoryStatusBadge = (status: string) => {
    switch(status) {
      case 'In Stock':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
      case 'Critical Shortage':
        return 'bg-rose-50 text-rose-600 border border-rose-200 animate-pulse';
      case 'Pending Delivery':
        return 'bg-blue-50 text-blue-600 border border-blue-200';
      default:
        return 'bg-slate-50 text-slate-500';
    }
  };

  const getEquipmentStatusBadge = (status: string) => {
    switch(status) {
      case 'Operational':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
      case 'Idle':
        return 'bg-amber-50 text-amber-600 border border-amber-200';
      case 'Maintenance':
        return 'bg-blue-50 text-blue-600 border border-blue-200';
      case 'Breakdown':
        return 'bg-rose-50 text-rose-600 border border-rose-200';
      default:
        return 'bg-slate-50 text-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Project Banner Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-indigo-800 p-6 text-white relative">
          <div className="absolute top-0 right-0 h-40 w-40 bg-white/5 rounded-full translate-x-10 -translate-y-10" />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-extrabold tracking-widest bg-white/10 px-3 py-1 rounded-full">
                Active Site Log
              </span>
              <h2 className="text-xl md:text-3xl font-extrabold tracking-tight">{project.name}</h2>
              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-semibold text-blue-100">
                <span className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{project.location}</span>
                </span>
                <span>&bull;</span>
                <span className="flex items-center space-x-1">
                  <Building2 className="h-4 w-4" />
                  <span>Client: {project.client}</span>
                </span>
                <span>&bull;</span>
                <span className="flex items-center space-x-1">
                  <Briefcase className="h-4 w-4" />
                  <span>Total Budget: {project.budget}</span>
                </span>
              </div>
            </div>

            {/* Banner Right: Progress Circle Gauge */}
            <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 self-start md:self-auto border border-white/10">
              <div className="text-right">
                <span className="text-xs text-blue-100 font-bold block uppercase">Physical Progress</span>
                <span className="text-2xl font-extrabold text-white">{project.progressPercent}%</span>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-white/20 flex items-center justify-center relative overflow-hidden">
                <div 
                  className="absolute inset-0 bg-blue-500 origin-bottom transition-all duration-1000"
                  style={{ height: `${project.progressPercent}%`, opacity: 0.4 }}
                />
                <Layers className="h-5 w-5 text-white z-10" />
              </div>
            </div>
          </div>
        </div>

        {/* Schedule dates bar */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-slate-500">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">Start Date</span>
            <span className="text-slate-700 font-bold flex items-center space-x-1">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>{project.startDate}</span>
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">Expected End</span>
            <span className="text-slate-700 font-bold flex items-center space-x-1">
              <Calendar className="h-4 w-4 text-amber-500" />
              <span>{project.expectedEndDate}</span>
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">Alert Load</span>
            <span className="text-slate-700 font-bold">3 Active, 1 Critical</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">DPR Cycle</span>
            <span className="text-emerald-600 font-bold flex items-center space-x-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Daily Synchronized</span>
            </span>
          </div>
        </div>
      </div>

      {/* Segmented Controller & Search Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 self-start">
          <button
            onClick={() => { setActiveTab('activities'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'activities' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            WBS Activities ({activities.length})
          </button>
          <button
            onClick={() => { setActiveTab('inventory'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'inventory' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Material Inventory ({inventory.length})
          </button>
          <button
            onClick={() => { setActiveTab('equipment'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'equipment' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Plant Machinery ({equipment.length})
          </button>
          <button
            onClick={() => { setActiveTab('dpr'); setSearchQuery(''); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'dpr' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Progress Logs (DPRs)
          </button>
        </div>

        {/* Search input (for search querying lists) */}
        {activeTab !== 'dpr' && (
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 text-xs rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-medium text-slate-700 shadow-sm"
            />
          </div>
        )}
      </div>

      {/* Tab Panels */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* WBS Activities Grid */}
        {activeTab === 'activities' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-6">WBS Code</th>
                  <th className="py-4 px-6">Activity Name</th>
                  <th className="py-4 px-6">Owner</th>
                  <th className="py-4 px-6">Timeline</th>
                  <th className="py-4 px-6">Critical Path</th>
                  <th className="py-4 px-6 text-right">Physical Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredActivities.map((act) => (
                  <tr key={act.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono text-slate-500 font-bold">{act.wbsCode}</td>
                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-800 block">{act.name}</span>
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-500">{act.owner}</td>
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      <span>{act.startDate}</span> &rarr; <span>{act.endDate}</span>
                    </td>
                    <td className="py-4 px-6">
                      {act.criticalPath ? (
                        <span className="bg-rose-50 text-rose-600 border border-rose-150 px-2 py-0.5 rounded-full font-bold text-[10px]">
                          Critical Path
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">Standard</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right space-y-1">
                      <div className="flex items-center justify-end space-x-2 text-[10px] font-bold text-slate-400">
                        <span>Actual: <span className="text-slate-700 font-extrabold">{act.actualProgress}%</span></span>
                        <span>/</span>
                        <span>Planned: <span>{act.plannedProgress}%</span></span>
                      </div>
                      <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden ml-auto">
                        <div 
                          className={`h-full ${getProgressColorClass(act.actualProgress, act.plannedProgress)}`}
                          style={{ width: `${act.actualProgress}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Material Inventory Grid */}
        {activeTab === 'inventory' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-6">Material Component</th>
                  <th className="py-4 px-6">Available Stock</th>
                  <th className="py-4 px-6">Target Metric Required</th>
                  <th className="py-4 px-6">Status Status</th>
                  <th className="py-4 px-6">Next Delivery Inbound</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredInventory.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2.5">
                        <Package className="h-4.5 w-4.5 text-slate-400" />
                        <span className="font-bold text-slate-800">{inv.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono font-extrabold text-slate-900">
                      {inv.availableQty} <span className="text-slate-400 font-semibold">{inv.unit}</span>
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-500 font-semibold">
                      {inv.requiredQty} {inv.unit}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${getInventoryStatusBadge(inv.status)}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      {inv.nextDeliveryDate ? (
                        <span className="flex items-center space-x-1 text-blue-600 font-semibold">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{inv.nextDeliveryDate}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">Stock Secured</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Plant Machinery Grid */}
        {activeTab === 'equipment' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-6">Equipment Asset</th>
                  <th className="py-4 px-6">Telemetry Status</th>
                  <th className="py-4 px-6">Utilization Percent</th>
                  <th className="py-4 px-6">Standby Idle Cost</th>
                  <th className="py-4 px-6 text-right">Asset Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredEquipment.map((eq) => (
                  <tr key={eq.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2.5">
                        <Wrench className="h-4.5 w-4.5 text-slate-400" />
                        <span className="font-bold text-slate-800">{eq.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${getEquipmentStatusBadge(eq.status)}`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-slate-700">
                      {eq.utilizationPercent}%
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-500 font-semibold">
                      ₹{eq.dailyCost.toLocaleString()} / day
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                        98% Normal
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* DPR Progress Logs List */}
        {activeTab === 'dpr' && (
          <div className="p-6 space-y-6">
            {dprs.map((dpr) => (
              <div key={dpr.id} className="bg-slate-50 rounded-xl p-5 border border-slate-100 space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h4 className="font-extrabold text-slate-800">Daily Progress Report: {dpr.date}</h4>
                    <p className="text-xs text-slate-400">Log ID: <span className="font-mono">{dpr.id}</span></p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      dpr.delayRiskFactor === 'High' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      Delay Risk: {dpr.delayRiskFactor}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-lg">
                      {dpr.weatherStatus} &bull; {dpr.temperature}°C
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  {/* Labour Details */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Site Labour Force</span>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-xl font-extrabold text-slate-900">{dpr.labourCount}</span>
                      <span className="text-slate-400 font-semibold">Active Craftsmen</span>
                    </div>
                    {dpr.labourShortagePercent > 0 && (
                      <span className="text-[11px] font-bold text-rose-600 flex items-center space-x-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>-{dpr.labourShortagePercent}% Shortage against plan</span>
                      </span>
                    )}
                  </div>

                  {/* Materials Delivered */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Materials Logged</span>
                    <ul className="space-y-1 list-disc pl-4 text-slate-600 font-medium">
                      {dpr.materialsReceived.map((mat, idx) => (
                        <li key={idx}>{mat}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Tasks Executed */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Physical Tasks Handled</span>
                    <ul className="space-y-1 text-slate-700 font-semibold list-disc pl-4">
                      {dpr.activitiesCompleted.map((act, idx) => (
                        <li key={idx}>{act}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
