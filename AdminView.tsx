/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Settings, 
  Users, 
  Activity, 
  Terminal, 
  Database, 
  ShieldCheck, 
  AlertCircle,
  ToggleLeft,
  ServerCrash
} from 'lucide-react';
import { User, SystemLog } from '../types';

interface AdminViewProps {
  users: User[];
  onRoleChange: (role: string) => void;
  currentRole: string;
}

export default function AdminView({
  users,
  onRoleChange,
  currentRole
}: AdminViewProps) {
  
  const systemLogs: SystemLog[] = [
    { timestamp: '14:32:01', service: 'Gemini-API', status: 'SUCCESS', message: 'Compiled daily concrete slump risk recommendation payload.' },
    { timestamp: '14:15:10', service: 'Auth-Core', status: 'SUCCESS', message: 'Project Director session JWT refreshed successfully.' },
    { timestamp: '13:58:44', service: 'CPM-Scheduler', status: 'SUCCESS', message: 'Recalculated critical path delay index for Tower A Lift Core.' },
    { timestamp: '13:02:11', service: 'DPR-Sync', status: 'SUCCESS', message: 'Inbound field labor headcount (280) parsed from daily log.' },
    { timestamp: '12:45:00', service: 'Inventory-Monitor', status: 'WARNING', message: 'Cement bag availableQty (220) fallen below critical limit.' }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Settings className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Control & Admin Center
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Admin console to toggle active user roles, review real-time API logs, and configure telemetry parameters.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-xs text-emerald-700 font-bold self-start md:self-auto">
          <Database className="h-4.5 w-4.5 text-emerald-500" />
          <span>System Storage Secured</span>
        </div>
      </div>

      {/* Role Switching Bento (Multi-role demo) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="border-b border-slate-50 pb-3">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center space-x-2">
            <Users className="h-4.5 w-4.5 text-blue-500" />
            <span>Interactive Multi-Role Emulator</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-semibold">
            Instantly shift user perspective to test distinct dashboard layouts and engineering clearance permissions.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            'Admin',
            'Project Director',
            'Project Manager',
            'Planning Engineer',
            'QA/QC Engineer',
            'Site Engineer',
            'Client'
          ].map((role) => (
            <button
              key={role}
              onClick={() => onRoleChange(role)}
              className={`p-3 text-xs font-bold rounded-xl border text-center transition-all ${
                currentRole === role 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10 scale-105' 
                  : 'bg-slate-50 text-slate-600 border-slate-150 hover:bg-slate-100'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User Database Panel */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center space-x-2">
              <Database className="h-4.5 w-4.5 text-indigo-500" />
              <span>Seeded User Directory</span>
            </h3>
          </div>

          <div className="space-y-3.5 divide-y divide-slate-50">
            {users.map((u, index) => (
              <div key={u.id} className={`flex items-center justify-between gap-2 ${index > 0 ? 'pt-3' : ''}`}>
                <div className="space-y-0.5">
                  <span className="text-xs font-extrabold text-slate-800 block">{u.name}</span>
                  <span className="text-[10px] text-slate-400 block font-mono font-semibold">{u.email}</span>
                </div>
                <span className="bg-slate-100 border border-slate-200 text-slate-700 font-extrabold px-2 py-0.5 rounded-lg text-[9px] uppercase tracking-wide">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time backend system logs terminal */}
        <div className="lg:col-span-2 bg-slate-900 rounded-2xl border border-slate-800 shadow-md p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-extrabold text-slate-200 text-sm flex items-center space-x-2">
                <Terminal className="h-4.5 w-4.5 text-emerald-400" />
                <span className="font-mono">Server Telemetry Logs</span>
              </h3>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[9px] font-bold font-mono">
                LIVE STREAMING
              </span>
            </div>

            <div className="font-mono text-[10px] space-y-3 max-h-[220px] overflow-y-auto">
              {systemLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="text-slate-500 font-semibold">[{log.timestamp}]</span>
                  <span className={`font-bold uppercase ${
                    log.status === 'SUCCESS' ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {log.service}
                  </span>
                  <span className="text-slate-300 font-medium">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-4 flex items-center justify-between text-[11px] text-slate-500 font-semibold font-mono">
            <span>Ping Rate: <span className="text-emerald-400">14ms</span></span>
            <span>Memory: <span className="text-emerald-400">32MB / 512MB</span></span>
          </div>
        </div>

      </div>
    </div>
  );
}
