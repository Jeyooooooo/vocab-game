import React from 'react';

export default function Dashboard({ onLaunchGame }) {
  const games = [
    {
      id: 'vocable',
      title: 'Vocab-le',
      description: 'The ultimate 6-letter word guessing game. Turn tiles green and unlock detailed definitions.',
      icon: '🟩',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      id: 'fill-blanks',
      title: 'Fill in the Blanks',
      description: 'Test your contextual logic by completing advanced sentences with the perfect vocabulary match.',
      icon: '✍️',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      id: 'match-up',
      title: 'Definition Match-Up',
      description: 'A fast-paced time attack game. Race against the ticking clock to map words to meanings.',
      icon: '⏱️',
      color: 'from-amber-500 to-orange-600',
    },
    {
      id: 'context-master',
      title: 'Context Master',
      description: 'Analyze real-world reading passages to deduce the meaning of advanced vocabulary words.',
      icon: '📖',
      color: 'from-purple-500 to-pink-600',
    },
  ];

  return (
    <>
      {/* Welcome Block */}
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl mb-3">
          Expand Your <span className="text-teal-400">Vocabulary</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl">
          Welcome to your interactive training arena. Select an activity below to sharpen your language skills, build streaks, and unlock achievements.
        </p>
      </div>

      {/* Feature/Game Grid Selection View */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {games.map((game) => (
          <div 
            key={game.id}
            className="group relative bg-slate-800/40 hover:bg-slate-800/70 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between backdrop-blur-xs shadow-xs"
          >
            <div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center text-xl shadow-md mb-4 group-hover:scale-105 transition-transform`}>
                {game.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-teal-400 transition-colors">
                {game.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                {game.description}
              </p>
            </div>
            
            <button 
              onClick={() => onLaunchGame(game)}
              className="w-full py-3 px-4 bg-slate-750 hover:bg-teal-600 group-hover:bg-slate-700 border border-slate-700 hover:border-transparent rounded-xl text-sm font-semibold tracking-wide cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 group-hover:text-white"
            >
              Launch Activity <span>🚀</span>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}