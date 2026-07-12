import React, { useState } from 'react';
import Dashboard from './Dashboard';

export default function App() {
  const [activeGame, setActiveGame] = useState(null);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-teal-500 selection:text-slate-900">
      {/* Background Gradient Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Navigation Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">🧠</span>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
              WordWiz
            </span>
          </div>
          <nav className="flex items-center space-x-6 text-sm font-medium text-slate-400">
            <button onClick={() => setActiveGame(null)} className="hover:text-slate-200 transition-colors cursor-pointer">Dashboard</button>
            <a href="#" className="hover:text-slate-200 transition-colors">Leaderboard</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Word Bank</a>
          </nav>
        </div>
      </header>

      {/* Main Content Router */}
      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {activeGame ? (
          <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-8 mb-8 backdrop-blur-sm transition-all animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <span>{activeGame.icon}</span>
                {activeGame.title}
              </h2>
              <button 
                onClick={() => setActiveGame(null)}
                className="px-4 py-2 text-sm font-medium bg-slate-750 border border-slate-700 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                ← Back to Arena
              </button>
            </div>
            
            {/* Interactive Sandbox Placeholder Area */}
            <div className="border-2 border-dashed border-slate-700 rounded-xl h-96 flex flex-col items-center justify-center text-center p-6 bg-slate-900/40">
              <span className="text-4xl mb-4 animate-bounce">🚧</span>
              <p className="text-xl font-semibold text-slate-300 mb-2">{activeGame.title} Interface Placeholder</p>
              <p className="text-sm text-slate-500 max-w-md">
                This clean workspace is ready for your dynamic components. Next step: connect your Supabase data logic here.
              </p>
            </div>
          </div>
        ) : (
          <Dashboard onLaunchGame={(game) => setActiveGame(game)} />
        )}
      </main>
    </div>
  );
}