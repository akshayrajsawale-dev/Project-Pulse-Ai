/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bot, Key, Mail, Sparkles, Building2, ShieldAlert } from 'lucide-react';
import { User } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
  users: User[];
}

export default function LoginView({
  onLoginSuccess,
  users
}: LoginViewProps) {
  const [email, setEmail] = useState('director@pulse.ai');
  const [password, setPassword] = useState('password123');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setErrorMsg('');

    // Simulate small timing delay for native authentication feel
    setTimeout(() => {
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (matched) {
        onLoginSuccess(matched);
      } else {
        setErrorMsg('Invalid credentials. Check quick-select profiles below.');
      }
      setIsLoggingIn(false);
    }, 600);
  };

  const selectQuickProfile = (u: User) => {
    setEmail(u.email);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Visual background lights */}
      <div className="absolute top-0 right-0 h-96 w-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-96 w-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        
        {/* Logo and Headings */}
        <div className="text-center space-y-3">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 h-14 w-14 rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-blue-500/25 border border-white/10 animate-bounce">
            <Building2 className="h-7 w-7 text-white" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">Project Pulse AI</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Know Tomorrow's Problems Today
            </p>
          </div>
        </div>

        {/* Core Login Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
          <div className="border-b border-slate-800/60 pb-3">
            <h2 className="text-sm font-extrabold text-slate-200">Authenticate Staff Portal</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Decision Intelligence & Analytics Platform</p>
          </div>

          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-400 p-3.5 rounded-xl flex items-start space-x-2">
              <ShieldAlert className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Staff Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all focus:bg-slate-900/40"
                  placeholder="e.g. director@pulse.ai"
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Password</label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all focus:bg-slate-900/40"
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  required
                />
              </div>
            </div>

            {/* Login CTA */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-lg shadow-blue-500/10 active:scale-95 transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              {isLoggingIn ? (
                <>
                  <div className="h-4.5 w-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Decrypting staff certificate...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5" />
                  <span>Secure Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Click Select Profile Section */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Quick Select Mock Profile
            </span>
            <div className="grid grid-cols-2 gap-2">
              {users.slice(0, 4).map((u) => (
                <button
                  key={u.id}
                  onClick={() => selectQuickProfile(u)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer text-[11px] ${
                    email.toLowerCase() === u.email.toLowerCase()
                      ? 'bg-blue-600/10 border-blue-500/40 text-blue-400 font-extrabold'
                      : 'bg-slate-950 border-slate-850 hover:bg-slate-900 text-slate-400 font-semibold'
                  }`}
                >
                  <span className="block truncate">{u.name}</span>
                  <span className="text-[9px] uppercase text-slate-500 block truncate font-bold mt-0.5">{u.role}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Footer info text */}
        <p className="text-[10px] text-center text-slate-600 font-semibold leading-relaxed">
          Authorized personnel only. Activities are audited by Project Pulse AI Core security protocols.
        </p>

      </div>
    </div>
  );
}
