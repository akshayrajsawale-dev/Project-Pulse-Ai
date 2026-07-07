/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Activity, 
  LayoutDashboard, 
  BrainCircuit, 
  CheckSquare, 
  MessageSquare, 
  AlertTriangle, 
  Construction, 
  Clock, 
  Sparkles, 
  ShieldAlert, 
  TrendingDown, 
  BookOpen, 
  Play, 
  FileText, 
  BarChart3, 
  Bell, 
  Settings, 
  LogOut, 
  ChevronDown,
  Building2,
  User,
  Menu,
  X
} from 'lucide-react';
import { User as UserType, ConstructionProject } from '../types';

interface SidebarProps {
  currentUser: UserType | null;
  onLogout: () => void;
  currentProjectId: string;
  onProjectChange: (id: string) => void;
  projects: ConstructionProject[];
  currentView: string;
  onViewChange: (view: string) => void;
  unreadCount: number;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({
  currentUser,
  onLogout,
  currentProjectId,
  onProjectChange,
  projects,
  currentView,
  onViewChange,
  unreadCount,
  sidebarOpen,
  setSidebarOpen
}: SidebarProps) {
  const currentProject = projects.find(p => p.id === currentProjectId) || projects[0];

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'project-pulse', name: 'Project Pulse', icon: Construction },
    { id: 'decision-centre', name: 'Daily Decision Centre', icon: BrainCircuit, badge: 3 },
    { id: 'chat-assistant', name: 'AI Chat Assistant', icon: MessageSquare },
    { id: 'delay-prediction', name: 'Delay Prediction', icon: Clock },
    { id: 'work-readiness', name: 'Work Readiness', icon: CheckSquare },
    { id: 'quality-prediction', name: 'Quality Prediction', icon: ShieldAlert },
    { id: 'cost-leakage', name: 'Cost Leakage', icon: TrendingDown },
    { id: 'lessons-learned', name: 'Lessons Learned', icon: BookOpen },
    { id: 'simulation', name: 'Simulation Engine', icon: Play },
    { id: 'reports', name: 'Reports', icon: FileText },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'admin', name: 'Admin', icon: Settings }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 w-64 bg-slate-900 text-slate-100 flex flex-col z-50 transform lg:translate-x-0 transition-transform duration-300 ease-in-out border-r border-slate-800 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header / Brand */}
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white tracking-tighter italic shrink-0">PAI</div>
            <h1 className="text-lg font-bold text-white tracking-tight">Project Pulse <span className="text-blue-400 font-bold">AI</span></h1>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-850"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Project Selector */}
        <div className="px-4 py-4 border-b border-slate-800 bg-slate-900/40">
          <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5 px-2">
            Active Site
          </label>
          <div className="relative">
            <select
              value={currentProjectId}
              onChange={(e) => {
                onProjectChange(e.target.value);
                setSidebarOpen(false);
              }}
              className="w-full bg-slate-850 border border-slate-800 text-sm text-slate-200 rounded-lg py-2 px-3 pr-10 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer font-medium"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name.split(' (')[0]}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
          </div>
          {currentProject && (
            <div className="mt-2 flex items-center justify-between px-2">
              <span className="text-xs text-slate-400 truncate max-w-[150px]">{currentProject.location}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                currentProject.status === 'On Track' ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60' :
                currentProject.status === 'Delayed' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/60' :
                'bg-rose-950/80 text-rose-400 border border-rose-800/60'
              }`}>
                {currentProject.status}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 px-3">
            Core Modules
          </span>
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors duration-150 group font-medium ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent className={`h-4.5 w-4.5 ${
                    isActive ? 'text-white' : 'text-slate-400/80 group-hover:text-slate-200'
                  }`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && !isActive && (
                  <span className="bg-amber-500 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {item.badge}
                  </span>
                )}
                {item.id === 'chat-assistant' && (
                  <Sparkles className="h-3 w-3 text-blue-400 group-hover:animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer Profile & Logout */}
        {currentUser && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/60">
            <div className="flex items-center space-x-3 mb-3 px-1">
              <div className="bg-blue-600 h-10 w-10 rounded-full flex items-center justify-center text-white font-bold uppercase shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-400 truncate font-medium">{currentUser.role}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-700/50 hover:border-rose-900/50 py-2 px-3 rounded-lg text-xs font-semibold transition-colors duration-150"
            >
              <LogOut className="h-4.5 w-4.5" />
              <span>Sign Out Suite</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
