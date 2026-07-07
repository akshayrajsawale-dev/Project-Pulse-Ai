/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ChevronRight, Bell, Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ProjectPulseView from './components/ProjectPulseView';
import DecisionCentreView from './components/DecisionCentreView';
import ChatAssistantView from './components/ChatAssistantView';
import WorkReadinessView from './components/WorkReadinessView';
import QualityPredictionView from './components/QualityPredictionView';
import DelayPredictionView from './components/DelayPredictionView';
import CostLeakageView from './components/CostLeakageView';
import SimulationView from './components/SimulationView';
import LessonsLearnedView from './components/LessonsLearnedView';
import ReportsView from './components/ReportsView';
import AnalyticsView from './components/AnalyticsView';
import AdminView from './components/AdminView';
import LoginView from './components/LoginView';

import { 
  ConstructionProject, 
  Activity, 
  InventoryItem, 
  EquipmentItem, 
  DPR, 
  AIRecommendation, 
  ChatMessage, 
  User 
} from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<ConstructionProject[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Core Data Lists
  const [activities, setActivities] = useState<Activity[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [dprs, setDprs] = useState<DPR[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Chat States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isGeneratingChat, setIsGeneratingChat] = useState<boolean>(false);

  // Trigger state to let cost leakage components refresh when decisions are assigned
  const [triggerRefresh, setTriggerRefresh] = useState<boolean>(false);

  // Loader state
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 1. Initial configuration fetch on mount
  useEffect(() => {
    const fetchInitialConfig = async () => {
      try {
        const [projRes, usersRes] = await Promise.all([
          fetch('/api/projects'),
          fetch('/api/users')
        ]);
        const projData = await projRes.json();
        const usersData = await usersRes.json();

        setProjects(projData);
        setUsers(usersData);

        // Preselect first project if available
        if (projData.length > 0) {
          setSelectedProjectId(projData[0].id);
        }

        // Set default logged-in staff
        if (usersData.length > 0) {
          // Pre-authenticate Project Director for immediate seamless access
          const director = usersData.find((u: any) => u.role === 'Project Director');
          setCurrentUser(director || usersData[0]);
        }
      } catch (err) {
        console.error("Error loading initial core configuration:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialConfig();
  }, []);

  // 2. Fetch detailed telemetry lists whenever project selection switches
  useEffect(() => {
    if (!selectedProjectId) return;

    const fetchProjectDetails = async () => {
      try {
        const [actRes, invRes, eqRes, dprRes, recRes] = await Promise.all([
          fetch(`/api/projects/${selectedProjectId}/activities`),
          fetch(`/api/projects/${selectedProjectId}/inventory`),
          fetch(`/api/projects/${selectedProjectId}/equipment`),
          fetch(`/api/projects/${selectedProjectId}/dprs`),
          fetch(`/api/projects/${selectedProjectId}/recommendations`)
        ]);

        const actData = await actRes.json();
        const invData = await invRes.json();
        const eqData = await eqRes.json();
        const dprData = await dprRes.json();
        const recData = await recRes.json();

        setActivities(actData);
        setInventory(invData);
        setEquipment(eqData);
        setDprs(dprData);
        setRecommendations(recData);
      } catch (err) {
        console.error("Error loading project telemetry specifications:", err);
      }
    };

    fetchProjectDetails();
  }, [selectedProjectId, triggerRefresh]);

  // Auth: Log out
  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Auth: Role shift (from admin center)
  const handleRoleChange = (role: string) => {
    if (!currentUser) return;
    const matchingUser = users.find(u => u.role === role);
    if (matchingUser) {
      setCurrentUser(matchingUser);
    } else {
      // Inline dynamic role updates
      setCurrentUser({
        ...currentUser,
        role: role as any,
        name: `Mock ${role}`
      });
    }
  };

  // AI Assistant Chat trigger
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { sender: 'user', text };
    setChatHistory((prev) => [...prev, userMsg]);
    setIsGeneratingChat(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          projectId: selectedProjectId,
          chatHistory: chatHistory.slice(-6) // Send context window of last 6 messages
        })
      });
      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        sender: 'assistant',
        text: data.reply,
        isStructured: data.isStructured,
        structuredData: data.structuredData
      };

      setChatHistory((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Error communicating with chat backend:", err);
      setChatHistory((prev) => [
        ...prev,
        { sender: 'assistant', text: "⚠ Apologies, the Project Pulse intelligence core experienced a localized timeout. Please retry your telemetry query." }
      ]);
    } finally {
      setIsGeneratingChat(false);
    }
  };

  // Assign Decision Action dispatcher
  const handleAssignRecommendation = async (recId: string, assignee: string) => {
    try {
      const response = await fetch(`/api/projects/${selectedProjectId}/recommendations/${recId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignee })
      });
      if (response.ok) {
        // Trigger state refresh
        setTriggerRefresh(!triggerRefresh);
      }
    } catch (err) {
      console.error("Error assigning decision recommendation:", err);
    }
  };

  // Main structural loader
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">
          Initiating Project Pulse AI Workspace...
        </span>
      </div>
    );
  }

  // Not logged in -> Render login card portal
  if (!currentUser) {
    return <LoginView onLoginSuccess={setCurrentUser} users={users} />;
  }

  const selectedProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  // Router dispatcher
  const renderActiveTab = () => {
    if (!selectedProject) return null;

    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            project={selectedProject} 
            recommendations={recommendations} 
            alerts={[]}
            onAssignRecommendation={handleAssignRecommendation}
            onNavigateToView={setActiveTab}
          />
        );
      case 'pulse':
        return (
          <ProjectPulseView 
            project={selectedProject} 
            activities={activities} 
            inventory={inventory} 
            equipment={equipment} 
            dprs={dprs} 
          />
        );
      case 'decisions':
        return (
          <DecisionCentreView 
            project={selectedProject} 
            recommendations={recommendations} 
            onAssignRecommendation={handleAssignRecommendation} 
          />
        );
      case 'chat':
        return (
          <ChatAssistantView 
            project={selectedProject} 
            chatHistory={chatHistory} 
            onSendMessage={handleSendMessage} 
            isGenerating={isGeneratingChat} 
          />
        );
      case 'readiness':
        return <WorkReadinessView project={selectedProject} activities={activities} />;
      case 'quality':
        return <QualityPredictionView project={selectedProject} />;
      case 'delay':
        return <DelayPredictionView project={selectedProject} />;
      case 'leakage':
        return <CostLeakageView project={selectedProject} triggerRefresh={triggerRefresh} />;
      case 'simulation':
        return <SimulationView project={selectedProject} activities={activities} />;
      case 'lessons':
        return <LessonsLearnedView project={selectedProject} />;
      case 'reports':
        return <ReportsView project={selectedProject} />;
      case 'analytics':
        return <AnalyticsView project={selectedProject} />;
      case 'admin':
        return (
          <AdminView 
            users={users} 
            onRoleChange={handleRoleChange} 
            currentRole={currentUser.role} 
          />
        );
      default:
        return <div className="text-sm font-semibold text-slate-500">View standing by.</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Dark Sidebar navigation rail */}
      <Sidebar
        currentUser={currentUser}
        onLogout={handleLogout}
        currentProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
        projects={projects}
        currentView={activeTab}
        onViewChange={setActiveTab}
        unreadCount={3}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Primary viewport shell */}
      <main className="flex-1 min-w-0 flex flex-col lg:pl-64">
        {/* Top Header navbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-2 text-slate-500 text-sm">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 mr-2"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden sm:inline">Projects</span>
            <ChevronRight className="h-4 w-4 hidden sm:inline text-slate-300" />
            <span className="font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-none">
              {selectedProject?.name || 'All Sites'}
            </span>
          </div>

          <div className="flex items-center gap-6">
            {/* Notification Bell */}
            <div className="relative cursor-pointer text-slate-400 hover:text-slate-600 transition-colors">
              <Bell className="w-6 h-6" />
              <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
            </div>
            
            {/* User Profile Pill */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold leading-none text-slate-900">{currentUser.name}</p>
                <p className="text-xs text-slate-500 mt-1">{currentUser.role}</p>
              </div>
              <div className="h-10 w-10 bg-slate-200 text-slate-700 rounded-full flex items-center justify-center font-bold uppercase shrink-0">
                {currentUser.name.substring(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Inner view container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 w-full max-w-7xl mx-auto">
          {renderActiveTab()}
        </div>

        {/* Footer Status Bar */}
        <footer className="h-8 bg-white border-t border-slate-200 flex items-center justify-between px-8 text-[10px] font-bold text-slate-400 uppercase">
          <div className="flex gap-4">
            <span>Connected: Project Database (Main)</span>
            <span className="text-emerald-500">AI Sync: Active</span>
          </div>
          <div>System Latency: 42ms | Version 2.4.1-stable</div>
        </footer>
      </main>
    </div>
  );
}
