import React, { useState } from 'react';
import { MOCK_USERS } from '../mockData';
import { User } from '../types';
import { HardHat, KeyRound, User as UserIcon, AlertCircle, ShieldCheck } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('pm_wei');
  const [password, setPassword] = useState('password');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const userMatch = MOCK_USERS.find(
      (u) => u.username === username.trim().toLowerCase() && u.password === password
    );

    if (userMatch) {
      onLoginSuccess({
        username: userMatch.username,
        name: userMatch.name,
        role: userMatch.role as any
      });
    } else {
      setErrorMsg('Invalid telemetry credentials. Ensure username and password are correct.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4 relative" id="login-panel">
      {/* Structural visual accents to mimic a technical SCADA control station */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.15)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />
      <div className="absolute top-10 left-10 hidden lg:flex items-center space-x-2 font-mono text-[10px] text-slate-500">
        <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
        <span>SECURE TERMINAL ENGAGED // SESSION_ID_8C2EE</span>
      </div>

      <div className="w-full max-w-md bg-[#1E293B] border border-slate-700 p-8 rounded-3xl shadow-2xl space-y-6 relative z-10">
        {/* Top Header Logo */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 bg-gradient-to-tr from-sky-600 to-sky-400 rounded-2xl flex items-center justify-center shadow-lg border border-sky-300/25">
            <HardHat className="w-8 h-8 text-slate-950" />
          </div>
          <div className="space-y-0.5">
            <h1 className="font-sans font-black text-2xl tracking-tight text-white">SiteSense</h1>
            <p className="text-xs font-mono text-slate-400">Cognitive Construction Site Platform</p>
          </div>
        </div>

        {/* Credentials hints container */}
        <div className="bg-[#0F172A] border border-slate-700 p-3.5 rounded-xl space-y-1.5 text-[11px] font-mono text-slate-400 leading-normal">
          <div className="text-sky-400 font-bold tracking-wider mb-0.5">ACCESS CREDENTIALS (MOCK):</div>
          <button
            type="button"
            onClick={() => {
              setUsername('pm_wei');
              setPassword('password');
            }}
            className="w-full text-left block hover:text-white transition-colors cursor-pointer group"
          >
            • PM Login: <span className="text-slate-200 group-hover:underline">pm_wei</span> // <span className="text-slate-400">password</span> <span className="text-[9px] text-sky-400 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">(Use)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUsername('safety_marcus');
              setPassword('password');
            }}
            className="w-full text-left block hover:text-white transition-colors cursor-pointer group"
          >
            • Inspector Login: <span className="text-slate-200 group-hover:underline">safety_marcus</span> // <span className="text-slate-400">password</span> <span className="text-[9px] text-sky-400 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">(Use)</span>
          </button>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="bg-rose-950/45 border border-rose-800 p-3.5 rounded-xl flex items-start space-x-2.5 text-xs text-rose-300 font-sans">
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div className="space-y-1.5">
            <label className="block text-slate-400 uppercase tracking-widest text-[10px] font-bold">Username</label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                placeholder="e.g. pm_wei"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-3 pl-11 pr-4 text-slate-100 font-sans focus:border-sky-500 outline-none placeholder-slate-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-slate-400 uppercase tracking-widest text-[10px] font-bold">Secure Passphrase</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-3 pl-11 pr-4 text-slate-100 font-sans focus:border-sky-500 outline-none placeholder-slate-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-6 bg-sky-500 hover:bg-sky-400 text-slate-950 font-sans font-bold text-sm py-3.5 rounded-xl transition-all shadow-md cursor-pointer text-center"
          >
            Authenticate Token
          </button>
        </form>

        <div className="text-center pt-2">
          <p className="text-[10px] text-slate-500 font-mono">
            Protected by SiteSense Security Decoupling Protocols.
          </p>
        </div>
      </div>
    </div>
  );
}
