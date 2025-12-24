import React, { useMemo } from 'react';
import { Player, Card, GridState, CellStatus, CardType } from '../types';
import { X, Check } from 'lucide-react';

interface TrackerGridProps {
  players: Player[];
  cards: Card[];
  grid: GridState;
  onCellClick?: (playerId: string, cardId: string) => void;
}

export const TrackerGrid: React.FC<TrackerGridProps> = ({ players, cards, grid, onCellClick }) => {
  
  // Group cards by type
  const groupedCards = useMemo(() => {
    return {
      suspects: cards.filter(c => c.type === CardType.SUSPECT),
      weapons: cards.filter(c => c.type === CardType.WEAPON),
      rooms: cards.filter(c => c.type === CardType.ROOM),
    };
  }, [cards]);

  const renderCell = (playerId: string, cardId: string) => {
    const status = grid[playerId]?.[cardId] || CellStatus.UNKNOWN;
    
    let content = <div className="w-full h-full"></div>;

    switch (status) {
      case CellStatus.HAS:
        content = (
          <div className="flex items-center justify-center w-full h-full bg-green-500/20 text-green-500 animate-in zoom-in duration-200">
            <Check size={20} strokeWidth={4} />
          </div>
        );
        break;
      case CellStatus.DEDUCED_HAS:
        content = (
          <div className="flex items-center justify-center w-full h-full bg-yellow-500/20 text-yellow-500 animate-in zoom-in duration-200">
            <Check size={20} strokeWidth={4} />
          </div>
        );
        break;
      case CellStatus.DOES_NOT_HAVE:
        content = (
          <div className="flex items-center justify-center w-full h-full bg-red-900/10 text-red-700/40 animate-in zoom-in duration-200">
            <X size={24} strokeWidth={2} />
          </div>
        );
        break;
    }

    return (
      <button 
        onClick={() => onCellClick?.(playerId, cardId)}
        className="w-full h-full block focus:outline-none focus:bg-slate-700/50 hover:bg-slate-700/30 transition-colors"
        title="Click to toggle status"
      >
        {content}
      </button>
    );
  };

  const renderSection = (title: string, sectionCards: Card[]) => (
    <>
      <tr className="sticky top-11 z-10">
        <td className="p-2 text-xs font-black text-slate-400 uppercase tracking-widest border-r border-slate-700 bg-slate-800">
          {title}
        </td>
        {players.map(p => (
          <td key={p.id} className="bg-slate-800 border-r border-slate-700"></td>
        ))}
      </tr>
      {sectionCards.map((card, idx) => {
        // Check if any player HAS this card (Manual or Deduced)
        const isFound = players.some(p => 
          grid[p.id]?.[card.id] === CellStatus.HAS || 
          grid[p.id]?.[card.id] === CellStatus.DEDUCED_HAS
        );
        
        return (
          <tr key={card.id} className={`group transition-colors ${idx % 2 === 0 ? 'bg-slate-900' : 'bg-slate-800/20'} hover:bg-slate-800/60`}>
            <td className={`p-2 text-sm border-r border-b border-slate-700/50 font-medium truncate max-w-[120px] md:max-w-[200px] transition-all duration-300 ${isFound ? 'text-slate-600 line-through decoration-slate-600 decoration-2' : 'text-slate-200'}`}>
              {card.name}
            </td>
            {players.map(player => (
              <td 
                key={`${player.id}-${card.id}`} 
                className="border-r border-b border-slate-700/50 p-0 text-center w-10 md:w-16 h-12"
              >
                {renderCell(player.id, card.id)}
              </td>
            ))}
          </tr>
        );
      })}
    </>
  );

  return (
    <div className="w-full overflow-hidden flex flex-col h-full bg-slate-900 border border-slate-700 rounded-lg shadow-2xl">
      <div className="overflow-auto scrollbar-hide flex-1">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-20 shadow-lg">
            <tr>
              <th className="p-3 text-left border-r border-b border-slate-700 min-w-[120px] bg-slate-900 text-slate-400 font-normal italic text-xs h-12">
                Evidence
              </th>
              {players.map(player => (
                <th key={player.id} className="border-r border-b border-slate-700 w-10 md:w-16 p-1 bg-slate-900 h-12 align-bottom pb-2">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-3 h-3 rounded-full ${player.color} shadow-sm shadow-black`} title={player.name}></div>
                    <span className="text-[10px] md:text-xs font-bold uppercase tracking-tighter text-slate-300 w-full truncate text-center">
                      {player.name.slice(0, 4)}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-slate-900">
            {renderSection('Suspects', groupedCards.suspects)}
            {renderSection('Weapons', groupedCards.weapons)}
            {renderSection('Rooms', groupedCards.rooms)}
          </tbody>
        </table>
      </div>
      <div className="p-3 border-t border-slate-700 bg-slate-800 text-[10px] md:text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-2 justify-center shadow-inner">
        <span className="flex items-center gap-1"><X size={14} className="text-red-800" /> Excluded</span>
        <span className="flex items-center gap-1"><Check size={14} className="text-green-500" /> Confirmed</span>
        <span className="flex items-center gap-1"><Check size={14} className="text-yellow-500" /> Deduced</span>
        <span className="flex items-center gap-1 text-slate-500">Click cell to edit</span>
      </div>
    </div>
  );
};