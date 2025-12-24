import React, { useState, useEffect } from 'react';
import { Setup } from './components/Setup';
import { TrackerGrid } from './components/TrackerGrid';
import { HypothesisForm } from './components/HypothesisForm';
import { Player, Card, LogEntry, GridState, CellStatus } from './types';
import { calculateGrid } from './utils/logic';
import { RotateCcw, Plus, NotebookPen, History } from 'lucide-react';

enum AppPhase {
  SETUP,
  GAME
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>(AppPhase.SETUP);
  const [players, setPlayers] = useState<Player[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [overrides, setOverrides] = useState<GridState>({});
  const [grid, setGrid] = useState<GridState>({});
  
  const [showInput, setShowInput] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Re-calculate grid whenever history or overrides changes
  useEffect(() => {
    if (phase === AppPhase.GAME) {
      const newGrid = calculateGrid(players, cards, history, overrides);
      setGrid(newGrid);
    }
  }, [history, overrides, players, cards, phase]);

  const handleStartGame = (finalPlayers: Player[], finalCards: Card[]) => {
    setPlayers(finalPlayers);
    setCards(finalCards);
    setPhase(AppPhase.GAME);
  };

  const handleAddLog = (entryData: Omit<LogEntry, 'id' | 'timestamp'>) => {
    const newEntry: LogEntry = {
      ...entryData,
      id: `log-${Date.now()}`,
      timestamp: Date.now()
    };
    setHistory([...history, newEntry]);
    setShowInput(false);
  };
  
  const handleReset = () => {
      if(confirm("Are you sure you want to quit this game and start over?")) {
          setPhase(AppPhase.SETUP);
          setHistory([]);
          setOverrides({});
          setGrid({});
      }
  }

  const handleCellClick = (playerId: string, cardId: string) => {
    // Cycle: UNKNOWN -> HAS -> DOES_NOT_HAVE -> UNKNOWN
    setOverrides(prev => {
        const currentOverride = prev[playerId]?.[cardId];
        const newOverrides = { ...prev };
        if (!newOverrides[playerId]) newOverrides[playerId] = {};

        if (currentOverride === undefined) {
            newOverrides[playerId][cardId] = CellStatus.HAS;
        } else if (currentOverride === CellStatus.HAS) {
            newOverrides[playerId][cardId] = CellStatus.DOES_NOT_HAVE;
        } else {
            // Remove override, return to deduced state
            delete newOverrides[playerId][cardId];
        }
        return newOverrides;
    });
  };

  const getPlayerName = (id: string | null) => players.find(p => p.id === id)?.name || 'Unknown';
  const getCardName = (id: string) => cards.find(c => c.id === id)?.name || 'Unknown';

  if (phase === AppPhase.SETUP) {
    return <Setup onStartGame={handleStartGame} />;
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Navbar */}
      <nav className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 md:px-6 z-30 shrink-0 shadow-md">
        <div className="flex items-center gap-2">
            <NotebookPen className="text-amber-500" />
            <span className="font-bold text-lg tracking-wider hidden md:inline text-slate-100">CLUE MASTER</span>
            <span className="font-bold text-lg tracking-wider md:hidden text-slate-100">CMD</span>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
             {/* New Hypothesis Button (Moved here) */}
             <button
                onClick={() => { setShowInput(!showInput); setShowHistory(false); }}
                className={`flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full font-bold text-sm transition-all ${
                    showInput 
                    ? 'bg-amber-500 text-slate-900' 
                    : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-900/20'
                }`}
            >
                <Plus size={18} />
                <span className="hidden md:inline">Hypothesis</span>
            </button>

             <div className="h-6 w-px bg-slate-700 mx-1"></div>

             <button 
                onClick={() => { setShowHistory(!showHistory); setShowInput(false); }}
                className={`p-2 rounded-full transition-colors ${showHistory ? 'bg-amber-500/20 text-amber-500' : 'hover:bg-slate-800 text-slate-400'}`}
                title="View History"
            >
                <History size={20} />
            </button>
            <button 
                onClick={handleReset}
                className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors"
                title="Reset Game"
            >
                <RotateCcw size={20} />
            </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col md:flex-row">
        
        {/* Left/Top: Grid (Always Visible) */}
        <div className={`flex-1 p-2 md:p-4 h-full overflow-hidden flex flex-col transition-all duration-300 ${showInput || showHistory ? 'opacity-20 md:opacity-100 pointer-events-none md:pointer-events-auto scale-95 md:scale-100' : ''}`}>
             <TrackerGrid 
                players={players} 
                cards={cards} 
                grid={grid} 
                onCellClick={handleCellClick}
             />
        </div>

        {/* Input Sidebar / Overlay */}
        {(showInput || showHistory) && (
            <div className="absolute inset-0 z-50 md:static md:w-[400px] md:border-l md:border-slate-800 bg-slate-900/95 md:bg-slate-900 backdrop-blur-sm md:backdrop-blur-none p-4 overflow-y-auto animate-in slide-in-from-right-10 duration-200 shadow-2xl">
                {showInput && (
                    <div className="h-full flex flex-col justify-center md:justify-start">
                        <HypothesisForm 
                            players={players} 
                            cards={cards} 
                            onSubmit={handleAddLog} 
                            onCancel={() => setShowInput(false)} 
                        />
                    </div>
                )}

                {showHistory && (
                    <div className="h-full flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-amber-500 flex items-center gap-2">
                                <History size={20}/> Case Log
                            </h2>
                            <button onClick={() => setShowHistory(false)} className="text-slate-500 hover:text-slate-300">Close</button>
                        </div>
                        <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            {history.length === 0 ? (
                                <p className="text-slate-600 italic text-center mt-10">No events recorded yet.</p>
                            ) : (
                                [...history].reverse().map((entry) => (
                                    <div key={entry.id} className="bg-slate-800 p-4 rounded border-l-4 border-amber-500 text-sm shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-bold text-slate-200">{getPlayerName(entry.askerId)}</span>
                                            <span className="text-xs text-slate-500">{new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                        <div className="text-slate-400 mb-2">
                                            Hypothesized: <span className="text-amber-500/90">{getCardName(entry.suspectId)}, {getCardName(entry.weaponId)}, {getCardName(entry.roomId)}</span>
                                        </div>
                                        <div className="pt-2 border-t border-slate-700/50">
                                            {entry.responderId ? (
                                                <span className="text-green-400 font-medium flex items-center gap-1">
                                                    • {getPlayerName(entry.responderId)} showed a card
                                                </span>
                                            ) : (
                                                <span className="text-slate-500 italic flex items-center gap-1">
                                                    • No one showed a card
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
}