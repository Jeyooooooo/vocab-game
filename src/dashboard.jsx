import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();

  const games = [
    {
      id: 'vocable',
      title: 'WordForge',
      description: 'Guess the hidden 5-letter word in 6 tries. Each guess reveals clues.',
      backgroundColor: 'bg-[#22c55e]/10',
      fontColor: 'text-[#22c55e]',
      icon: '⚙️',
      badge: 'Daily',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      arrowColor: 'text-emerald-600',
      dotColor: 'bg-emerald-500',
      instructions: 'Type a 5-letter word and press Enter. Green = correct position, yellow = right letter wrong spot.',
    },
    {
      id: 'fill-blanks',
      title: 'Fill in the Blank',
      description: 'Complete the sentence by finding the perfect missing word.',
      backgroundColor: 'bg-[#3b82f6]/10',
      fontColor: 'text-[#3b82f6]',  
      icon: '📖',
      badge: 'Classic',
      badgeColor: 'bg-sky-500/10 text-sky-600 border-sky-500/20',
      arrowColor: 'text-sky-600',
      dotColor: 'bg-sky-500',
      instructions: 'Read the sentence and type the missing word. Use the hint button if you get stuck.',
    },
    {
      id: 'match-up',
      title: 'Definition Matchup',
      description: 'Connect words to their definitions before time runs out.',
      backgroundColor: 'bg-[#a855f7]/10',
      fontColor: 'text-[#a855f7]',
      icon: '🔀',
      badge: 'New',
      badgeColor: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
      arrowColor: 'text-purple-600',
      dotColor: 'bg-purple-500',
      instructions: 'Tap a word on the left, then tap its definition on the right. Match all pairs to finish.',
    },
    {
      id: 'synonym-sprint',
      title: 'Synonym Sprint',
      description: 'Find the synonym for each word as fast as you can. Speed matters.',
      backgroundColor: 'bg-[#ec4899]/10',
      fontColor: 'text-[#ec4899]',
      icon: '⚡',
      badge: 'Hot',
      badgeColor: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
      arrowColor: 'text-rose-600',
      dotColor: 'bg-rose-500',
      instructions: 'Choose the word closest in meaning to the one shown. Work through all rounds.',
    },
  ];

  return (
    <main className="max-w-6xl mx-auto px-6 pt-16 relative z-10 font-mono">
      
      {/* Header Grid Layout (Left Content vs Right App Branding) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start mb-12">
        
        {/* Left Side: Dynamic Instructions Headline */}
        <div className="md:col-span-9 max-w-2xl">
          <div className="text-[10px] font-bold tracking-widest uppercase text-zinc-400 mb-2">
            English Class &middot; Vocabulary
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#1c2219] leading-tight">
            Choose an activity <br />
            <span className="text-[#2d5a27]">and get started.</span>
          </h1>
          <p className="text-sm font-medium text-zinc-500 mt-4 leading-relaxed">
            Pick any game below to practice vocabulary. Click a card to begin.
          </p>
        </div>

        {/* Right Side: Clean Top-Right Website Title & Logo Graphic */}
        <div className="md:col-span-3 justify-self-start md:justify-self-end flex items-center space-x-2.5">
          <span className="font-bold text-lg tracking-tight text-[#1c2219]">
            WordWiz
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#2d5a27] flex items-center justify-center font-bold text-white shadow-xs select-none">
            W
          </div>
        </div>

      </div>

      {/* The Game Cards Layout Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {games.map((game) => (
          <div
            key={game.id}
            onClick={() => {
              if (game.id === 'vocable') {
                navigate('/wordforge');
              }
            }}
            className={`group border border-[#e8e6dc] ${game.backgroundColor} hover:border-zinc-300 rounded-2xl p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-md relative overflow-hidden`}
          >
            <div>
              {/* Upper row: Functional Type Symbol and Status Token */}
              <div className="flex justify-between items-center mb-6">
                <div className="w-9 h-9 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-600">
                  {game.icon}
                </div>
                <span className={`text-[10px] px-2 py-0.5 font-bold tracking-wide rounded border ${game.badgeColor}`}>
                  {game.badge}
                </span>
              </div>

              {/* Main Content Area */}
              <h3 className={`font-extrabold text-base ${game.fontColor} mb-2 tracking-tight`}>
                {game.title}
              </h3>
              <p className="text-xs text-zinc-500 font-medium leading-relaxed mb-8">
                {game.description}
              </p>
            </div>

            {/* Dynamic Bottom Chevron Link */}
            <div className="flex justify-end pt-2">
              <span className={`text-lg font-bold transition-transform group-hover:translate-x-1 ${game.arrowColor}`}>
                &rarr;
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Lower Instructional Pane Block */}
      <div className="bg-white/30 border border-[#e8e6dc] rounded-2xl p-6 shadow-xs backdrop-blur-xs">
        <h2 className="text-xs font-bold tracking-wider uppercase text-[#1c2219] border-b border-zinc-100 pb-3 mb-5">
          How to Play
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {games.map((game) => (
            <div key={game.id} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${game.dotColor}`}></span>
                <h4 className="text-xs font-bold text-[#1c2219]">{game.title}</h4>
              </div>
              <p className="text-[11px] text-zinc-500 font-medium leading-relaxed pl-3.5">
                {game.instructions}
              </p>
            </div>
          ))}
        </div>
      </div>

    </main>
  );
}