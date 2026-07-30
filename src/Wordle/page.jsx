import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchGameWordByLength, verifyValidDictionaryWord } from '../services/wordService';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE']
];

export default function WordForge() {
  const navigate = useNavigate();

  // Dynamic Workspace State
  const [wordLength, setWordLength] = useState(5);
  const [targetWord, setTargetWord] = useState('');
  const [targetDefinition, setTargetDefinition] = useState('');

  // Active Game Mechanics
  const [board, setBoard] = useState(Array(6).fill(null).map(() => Array(5).fill('')));
  const [evaluations, setEvaluations] = useState(Array(6).fill(null).map(() => Array(5).fill('')));
  const [currentRow, setCurrentRow] = useState(0);
  const [currentCol, setCurrentCol] = useState(0);

  // Status & Messaging Flags
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [gameStatus, setGameStatus] = useState('PLAYING'); // 'PLAYING' | 'WON' | 'LOST'
  const [toastMessage, setToastMessage] = useState('');
  const [letterStatuses, setLetterStatuses] = useState({}); // Stores key colors for keyboard

  // Initialize or Reset the Word Matrix
  useEffect(() => {
    let isMounted = true;

    async function initWorkspaceWord() {
      setIsLoading(true);
      setErrorMessage(null);
      setToastMessage('');
      try {
        const data = await fetchGameWordByLength(wordLength);

        if (isMounted) {
          setTargetWord(data.word.toUpperCase());
          setTargetDefinition(data.definition);
          
          console.log("███████ TARGET WORD SELECTION TEST ███████");
          console.log("👉 SELECTED WORD:", data.word.toUpperCase());
          console.log("👉 DEFINITION:", data.definition);
          console.log("████████████████████████████████████████");

          // Reset Game Loop State
          setBoard(Array(6).fill(null).map(() => Array(wordLength).fill('')));
          setEvaluations(Array(6).fill(null).map(() => Array(wordLength).fill('')));
          setCurrentRow(0);
          setCurrentCol(0);
          setGameStatus('PLAYING');
          setLetterStatuses({});
        }
      } catch (err) {
        if (isMounted) setErrorMessage(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initWorkspaceWord();
    return () => { isMounted = false; };
  }, [wordLength]);

  // Display temporary floating messages (e.g., "NOT IN WORD LIST")
  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2000);
  }, []);

  // Evaluate tile matches (Green = Correct, Yellow = Present, Gray = Absent)
  const evaluateGuess = useCallback((guess) => {
    const targetArr = targetWord.split('');
    const guessArr = guess.split('');
    const result = Array(wordLength).fill('absent');
    const targetUsed = Array(wordLength).fill(false);

    // Pass 1: Mark Exact Matches (Green)
    guessArr.forEach((char, i) => {
      if (char === targetArr[i]) {
        result[i] = 'correct';
        targetUsed[i] = true;
      }
    });

    // Pass 2: Mark Misplaced Matches (Yellow)
    guessArr.forEach((char, i) => {
      if (result[i] !== 'correct') {
        const foundIndex = targetArr.findIndex((tChar, tIdx) => tChar === char && !targetUsed[tIdx]);
        if (foundIndex !== -1) {
          result[i] = 'present';
          targetUsed[foundIndex] = true;
        }
      }
    });

    return result;
  }, [targetWord, wordLength]);

  // Process word submission when pressing ENTER
  const handleSubmit = useCallback(async () => {
    if (gameStatus !== 'PLAYING' || isVerifying) return;

    if (currentCol < wordLength) {
      showToast('NOT ENOUGH LETTERS');
      return;
    }

    const currentGuess = board[currentRow].join('').toUpperCase();

    // Prevent submitting incomplete rows
    if (currentGuess.length !== wordLength) {
      showToast('NOT ENOUGH LETTERS');
      return;
    }

    setIsVerifying(true);

    try {
      // 🔍 Dynamic Hybrid Validation
      const isValid = await verifyValidDictionaryWord(currentGuess);
      
      if (!isValid) {
        showToast('NOT IN WORD LIST');
        return; // ⛔ Stop! Gibberish input rejected here.
      }

      // Evaluate against target word
      const rowEvaluation = evaluateGuess(currentGuess);
      
      // 1. Update evaluations matrix safely using functional state update
      setEvaluations((prevEvals) => {
        const newEvals = prevEvals.map((row) => [...row]);
        newEvals[currentRow] = rowEvaluation;
        return newEvals;
      });

      // 2. Update keyboard color statuses
      setLetterStatuses((prevStatuses) => {
        const newStatuses = { ...prevStatuses };
        currentGuess.split('').forEach((char, i) => {
          const status = rowEvaluation[i];
          const existingStatus = newStatuses[char];

          if (status === 'correct') {
            newStatuses[char] = 'correct';
          } else if (status === 'present' && existingStatus !== 'correct') {
            newStatuses[char] = 'present';
          } else if (!existingStatus) {
            newStatuses[char] = 'absent';
          }
        });
        return newStatuses;
      });

      // 3. Check Win/Loss conditions
      if (currentGuess === targetWord) {
        setGameStatus('WON');
        showToast('SPLENDID! WORD DISCOVERED');
      } else if (currentRow === 5) {
        setGameStatus('LOST');
        showToast(`GAME OVER: ${targetWord}`);
      } else {
        // Advance to next row
        setCurrentRow((prev) => prev + 1);
        setCurrentCol(0);
      }
    } catch (err) {
      console.error("Validation error:", err);
      showToast('SYSTEM ERROR VALIDATING WORD');
    } finally {
      setIsVerifying(false);
    }
  }, [board, currentCol, currentRow, evaluateGuess, gameStatus, isVerifying, showToast, targetWord, wordLength]);

  // Central key handler for typing, backspacing, and enter actions
  const handleKeyPress = useCallback((key) => {
    if (gameStatus !== 'PLAYING' || isVerifying) return;

    const upperKey = key.toUpperCase();

    if (upperKey === 'ENTER') {
      handleSubmit();
    } else if (upperKey === 'BACKSPACE' || upperKey === 'DELETE') {
      if (currentCol > 0) {
        setBoard((prev) => {
          const newBoard = prev.map((r) => [...r]);
          newBoard[currentRow][currentCol - 1] = '';
          return newBoard;
        });
        setCurrentCol((prev) => prev - 1);
      }
    } else if (/^[A-Z]$/.test(upperKey)) {
      if (currentCol < wordLength) {
        setBoard((prev) => {
          const newBoard = prev.map((r) => [...r]);
          newBoard[currentRow][currentCol] = upperKey;
          return newBoard;
        });
        setCurrentCol((prev) => prev + 1);
      }
    }
  }, [currentCol, currentRow, gameStatus, handleSubmit, isVerifying, wordLength]);

  // Bind physical keyboard events
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      handleKeyPress(e.key);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f7f6f0] flex items-center justify-center font-mono">
        <div className="text-xs font-bold text-[#2d5a27] animate-pulse">// FETCHING_TARGET_WORD_DATA_STREAM...</div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen bg-[#f7f6f0] flex flex-col items-center justify-center font-mono p-6 text-center">
        <div className="text-xs font-bold text-rose-600 mb-2">// ERROR_INITIALIZING_DATA_STREAM</div>
        <p className="text-[11px] text-zinc-500 mb-4 max-w-sm">{errorMessage}</p>
        <button 
          onClick={() => setWordLength(5)}
          className="px-3 py-1.5 text-xs font-bold bg-white border border-[#e8e6dc] text-[#1c2219] rounded-lg cursor-pointer"
        >
          RESET STATE RETRY
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-6 pt-12 relative z-10 font-mono pb-16">
      
      {/* Toast Notification Floating Banner */}
      {toastMessage && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-[#1c2219] text-white px-4 py-2 rounded-lg text-xs font-bold shadow-lg tracking-wider animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Header Bar Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#e6e4d9] pb-6 mb-10">
        <div>
          <div className="text-[10px] font-bold tracking-widest uppercase text-zinc-400 mb-1">[ MODE: WORDFORGE ]</div>
          <h1 className="text-2xl font-black text-[#1c2219] uppercase tracking-tight">Deduce the Hidden Word_</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-white border border-[#e8e6dc] rounded-lg p-1 flex gap-1 text-[11px] font-bold">
            {[5, 6, 7].map((len) => (
              <button
                key={len}
                onClick={() => setWordLength(len)}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${wordLength === len ? 'bg-[#2d5a27] text-white' : 'text-zinc-400 hover:text-zinc-600'}`}
              >
                {len}L
              </button>
            ))}
          </div>
          <button onClick={() => navigate('/dashboard')} className="px-3 py-1.5 text-xs font-bold bg-white border border-[#e8e6dc] text-[#1c2219] rounded-lg shadow-xs cursor-pointer hover:border-zinc-400 transition-all">&larr; EXIT</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT AREA: Matrix Board & Virtual Keyboard */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-6 bg-white/40 border border-[#e8e6dc] rounded-2xl p-6 sm:p-8 backdrop-blur-xs">
          
          {/* Dynamic Grid Layout */}
          <div className="grid grid-rows-6 gap-2 w-full max-w-[380px]">
            {board.map((row, rowIndex) => (
              <div 
                key={rowIndex} 
                className="grid gap-2 justify-center w-full" 
                style={{ gridTemplateColumns: `repeat(${wordLength}, minmax(0, 1fr))` }}
              >
                {row.map((letter, colIndex) => {
                  const evalStatus = evaluations[rowIndex]?.[colIndex];
                  
                  // Color scheme mapper based on evaluation
                  let bgClasses = 'bg-white border-[#e8e6dc] text-[#1c2219]';
                  if (evalStatus === 'correct') {
                    bgClasses = 'bg-[#2d5a27] border-[#2d5a27] text-white font-black';
                  } else if (evalStatus === 'present') {
                    bgClasses = 'bg-amber-500 border-amber-500 text-white font-black';
                  } else if (evalStatus === 'absent') {
                    bgClasses = 'bg-zinc-400 border-zinc-400 text-white font-black';
                  }

                  return (
                    <div 
                      key={colIndex} 
                      className={`aspect-square w-full rounded-lg border-2 flex items-center justify-center text-lg font-black tracking-tight uppercase select-none transition-all duration-300 ${bgClasses}`}
                    >
                      {letter}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Interactive On-Screen Keyboard */}
          <div className="w-full max-w-[480px] space-y-1.5 pt-4 border-t border-[#e8e6dc]">
            {KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1">
                {row.map((key) => {
                  const status = letterStatuses[key];
                  let keyBg = 'bg-white text-[#1c2219] border-[#e8e6dc] hover:bg-zinc-100';

                  if (status === 'correct') keyBg = 'bg-[#2d5a27] text-white border-[#2d5a27]';
                  else if (status === 'present') keyBg = 'bg-amber-500 text-white border-amber-500';
                  else if (status === 'absent') keyBg = 'bg-zinc-300 text-zinc-500 border-zinc-300';

                  const isWide = key === 'ENTER' || key === 'BACKSPACE';

                  return (
                    <button
                      key={key}
                      onClick={() => handleKeyPress(key)}
                      disabled={isVerifying}
                      className={`h-10 border rounded text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer select-none active:scale-95 ${keyBg} ${isWide ? 'px-3 text-[10px]' : 'w-8'}`}
                    >
                      {key === 'BACKSPACE' ? '⌫' : key}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

        </div>

        {/* RIGHT AREA: Target Definition Card & Game Logs */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#e8e6dc] rounded-xl p-5 shadow-xs">
            <h3 className="text-[10px] font-bold tracking-wider uppercase text-zinc-400 border-b border-zinc-100 pb-2.5 mb-4">// TARGET_DEFINITION_INSIGHT</h3>
            
            {gameStatus === 'PLAYING' ? (
              <div className="py-6 text-center">
                <div className="text-xl mb-2">🔒</div>
                <p className="text-[11px] text-zinc-400 leading-relaxed max-w-xs mx-auto">
                  Definition details will unlock once the active game session concludes.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#1c2219] uppercase">{targetWord}</h4>
                  <span className={`text-[10px] px-2 py-0.5 font-bold rounded ${gameStatus === 'WON' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {gameStatus === 'WON' ? 'SOLVED' : 'FAILED'}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">{targetDefinition}</p>
                <button
                  onClick={() => setWordLength(wordLength)}
                  className="mt-4 w-full py-2 bg-[#2d5a27] text-white text-xs font-bold rounded-lg hover:bg-[#23471f] transition-colors cursor-pointer"
                >
                  PLAY AGAIN
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}