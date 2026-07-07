/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  MessageSquare, 
  Bot, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  BrainCircuit
} from 'lucide-react';
import { ChatMessage, ConstructionProject } from '../types';

interface ChatAssistantViewProps {
  project: ConstructionProject;
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isGenerating: boolean;
}

export default function ChatAssistantView({
  project,
  chatHistory,
  onSendMessage,
  isGenerating
}: ChatAssistantViewProps) {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Quick Prompt Prompts
  const quickPrompts = [
    { label: "What should I do today?", text: "What should I do today?" },
    { label: "Why is Tower A delayed?", text: "Why is Tower A delayed?" },
    { label: "Predict tomorrow's risks", text: "Predict tomorrow's risks." },
    { label: "List active project metrics", text: "Show the pending metrics and active site constraints." }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isGenerating) return;
    setInputText('');
    await onSendMessage(textToSend);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend(inputText);
    }
  };

  // Auto scroll to chat bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-12rem)] min-h-[500px]">
      
      {/* Header Panel */}
      <div className="h-16 border-b border-slate-100 px-6 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/10">
            <Bot className="h-5 w-5 text-blue-100 animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center space-x-1.5">
              <span>Project Pulse AI Assistant</span>
              <span className="bg-blue-100 text-blue-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Core v3.5</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold">
              Construction Analytics & Logistics Specialist Active
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
          <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
          <span>Server Secured</span>
        </div>
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/40">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
            <div className="bg-blue-50 text-blue-600 p-4 rounded-full border border-blue-100">
              <BrainCircuit className="h-8 w-8 text-blue-500" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-extrabold text-slate-800">Consult Project Pulse Intelligence</h4>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                Welcome! I am fully integrated into the **{project.name}** active site data, WBS schedules, NCR audits, and local concrete log books. Ask me to diagnose delays or construct recovery alternatives.
              </p>
            </div>
            <div className="w-full grid grid-cols-1 gap-2.5 pt-4">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block text-left px-1">
                Suggested Telemetry Queries
              </span>
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p.text)}
                  className="w-full bg-white hover:bg-blue-50/20 hover:border-blue-200 border border-slate-150 text-xs font-bold text-slate-700 p-3 rounded-xl text-left transition-all flex items-center justify-between group"
                >
                  <span>{p.label}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {chatHistory.map((msg, index) => {
              const isAssistant = msg.sender === 'assistant';
              return (
                <div 
                  key={index} 
                  className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} gap-3 max-w-4xl ${
                    !isAssistant ? 'ml-auto' : 'mr-auto'
                  }`}
                >
                  {/* Avatar */}
                  {isAssistant && (
                    <div className="bg-blue-600 text-white h-9 w-9 rounded-xl flex-shrink-0 flex items-center justify-center shadow-md shadow-blue-500/10">
                      <Bot className="h-4.5 w-4.5 text-blue-500" style={{ filter: "brightness(2)" }} />
                    </div>
                  )}

                  <div className="space-y-3 flex-1 min-w-0">
                    {/* Speech Card */}
                    <div className={`p-4 rounded-2xl border text-sm leading-relaxed ${
                      isAssistant 
                        ? 'bg-white border-slate-100 text-slate-800 shadow-sm' 
                        : 'bg-blue-600 border-blue-700 text-white shadow-md shadow-blue-900/10'
                    }`}>
                      {/* Markdown rendering simplified formatting helper */}
                      <div className="whitespace-pre-wrap font-medium text-xs leading-relaxed space-y-2">
                        {msg.text.split('\n\n').map((paragraph, pIdx) => {
                          if (paragraph.startsWith('###')) {
                            return <h4 key={pIdx} className="font-extrabold text-slate-900 text-sm mt-3 border-b border-slate-100 pb-1">{paragraph.replace('###', '').trim()}</h4>;
                          }
                          if (paragraph.startsWith('**')) {
                            return <p key={pIdx} className="font-bold">{paragraph}</p>;
                          }
                          return <p key={pIdx} className={isAssistant ? 'text-slate-600' : 'text-blue-50'}>{paragraph}</p>;
                        })}
                      </div>
                    </div>

                    {/* Telemetry structured cards */}
                    {isAssistant && msg.isStructured && msg.structuredData && (
                      <div className="bg-slate-100/50 border border-slate-150 rounded-2xl p-4 space-y-4 shadow-inner max-w-2xl">
                        {/* Reasoning Panel */}
                        {msg.structuredData.reasoning && (
                          <div className="space-y-2">
                            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block">Pulse Rationale Diagnostics</span>
                            <div className="space-y-2">
                              {msg.structuredData.reasoning.map((reason, idx) => (
                                <div key={idx} className="flex items-start space-x-2.5 text-xs text-slate-600 font-medium">
                                  <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                  <span>{reason}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Decisions Proposed */}
                        {msg.structuredData.recommendations && (
                          <div className="space-y-2 pt-2 border-t border-slate-200">
                            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block">Recommended Optimal Directives</span>
                            <div className="space-y-1.5">
                              {msg.structuredData.recommendations.map((rec, idx) => (
                                <div key={idx} className="bg-white border border-slate-150 p-2.5 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-between">
                                  <span>{rec}</span>
                                  <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-150 px-2 py-0.5 rounded-md">AI Optimal</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Metrics Table */}
                        {msg.structuredData.metrics && (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200">
                            {msg.structuredData.metrics.map((met, idx) => (
                              <div key={idx} className="bg-white border border-slate-150 p-2.5 rounded-xl">
                                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">{met.label}</span>
                                <span className="text-xs font-extrabold text-slate-800 mt-0.5 block">{met.value}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* User Avatar */}
                  {!isAssistant && (
                    <div className="bg-slate-200 text-slate-700 h-9 w-9 rounded-xl flex-shrink-0 flex items-center justify-center font-bold shadow-inner">
                      <User className="h-4.5 w-4.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Spinner loader while generating */}
            {isGenerating && (
              <div className="flex justify-start gap-3">
                <div className="bg-blue-600 text-white h-9 w-9 rounded-xl flex-shrink-0 flex items-center justify-center shadow-md animate-pulse">
                  <Bot className="h-4.5 w-4.5 text-blue-200" />
                </div>
                <div className="bg-white border border-slate-100 p-4 rounded-2xl flex items-center space-x-2.5 text-xs text-slate-500 font-semibold shadow-sm">
                  <div className="flex space-x-1">
                    <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span>Project Pulse Core scanning construction metrics...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Input panel */}
      <div className="p-4 border-t border-slate-100 bg-white">
        {/* Quick prompt badges above typing area */}
        {chatHistory.length > 0 && (
          <div className="flex items-center space-x-2 overflow-x-auto pb-3 scrollbar-none">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex-shrink-0">Quick Queries:</span>
            {quickPrompts.slice(0, 3).map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p.text)}
                disabled={isGenerating}
                className="bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-[10px] font-extrabold text-slate-600 px-3 py-1 rounded-full border border-slate-150 hover:border-blue-200 transition-colors flex-shrink-0 cursor-pointer disabled:opacity-50"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="Ask about schedule delays, MEP coordination, or work readiness..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isGenerating}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 transition-all shadow-inner"
          />
          <button
            onClick={() => handleSend(inputText)}
            disabled={!inputText.trim() || isGenerating}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 text-white disabled:text-slate-400 p-3 rounded-xl shadow-md shadow-blue-600/10 disabled:shadow-none active:scale-95 transition-all flex items-center justify-center flex-shrink-0 cursor-pointer"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
