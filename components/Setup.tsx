import React, { useState } from 'react';
import { Player, Card, CardType } from '../types';
import { DEFAULT_SUSPECTS, DEFAULT_WEAPONS, DEFAULT_ROOMS, PLAYER_COLORS } from '../constants';
import { Plus, Trash2, GripVertical, Check, Play } from 'lucide-react';

interface SetupProps {
  onStartGame: (players: Player[], cards: Card[]) => void;
}

export const Setup: React.FC<SetupProps> = ({ onStartGame }) => {
  const [players, setPlayers] = useState<Player[]>([
    { id: 'p1', name: 'Player 1', color: PLAYER_COLORS[0], order: 0 },
    { id: 'p2', name: 'Player 2', color: PLAYER_COLORS[1], order: 1 }
  ]);
  const [suspects, setSuspects] = useState<Card[]>(DEFAULT_SUSPECTS);
  const [weapons, setWeapons] = useState<Card[]>(DEFAULT_WEAPONS);
  const [rooms, setRooms] = useState<Card[]>(DEFAULT_ROOMS);

  const [newPlayerName, setNewPlayerName] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [activeTab, setActiveTab] = useState<'players' | 'suspects' | 'weapons' | 'rooms'>('players');

  // Player Handlers
  const addPlayer = () => {
    if (!newPlayerName.trim()) return;
    const newPlayer: Player = {
      id: `p-${Date.now()}`,
      name: newPlayerName,
      color: PLAYER_COLORS[players.length % PLAYER_COLORS.length],
      order: players.length
    };
    setPlayers([...players, newPlayer]);
    setNewPlayerName('');
  };

  const removePlayer = (id: string) => {
    setPlayers(players.filter(p => p.id !== id).map((p, idx) => ({ ...p, order: idx })));
  };

  // Card Handlers
  const addCard = (type: CardType) => {
    if (!newItemName.trim()) return;
    const newCard: Card = {
      id: `c-${Date.now()}`,
      name: newItemName,
      type
    };
    
    if (type === CardType.SUSPECT) setSuspects([...suspects, newCard]);
    if (type === CardType.WEAPON) setWeapons([...weapons, newCard]);
    if (type === CardType.ROOM) setRooms([...rooms, newCard]);
    setNewItemName('');
  };

  const removeCard = (id: string, type: CardType) => {
    if (type === CardType.SUSPECT) setSuspects(suspects.filter(c => c.id !== id));
    if (type === CardType.WEAPON) setWeapons(weapons.filter(c => c.id !== id));
    if (type === CardType.ROOM) setRooms(rooms.filter(c => c.id !== id));
  };

  const toggleCard = (card: Card, isActive: boolean, type: CardType) => {
      // In this simplified view, we just remove it if unchecked. 
      // Ideally we might want a 'disabled' state, but removing works for "available" lists.
      if (!isActive) {
        removeCard(card.id, type);
      }
      // Re-adding deleted defaults is tricky without a separate 'available' list.
      // For this implementation, we just show current lists.
  };

  const canStart = players.length >= 2 && suspects.length > 0 && weapons.length > 0 && rooms.length > 0;

  const renderCardList = (cards: Card[], type: CardType) => (
    <div className="space-y-2">
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={activeTab === type.toLowerCase() + 's' ? newItemName : ''}
          onChange={(e) => {
              setNewItemName(e.target.value);
              // Ensure we are typing in the right tab's input context
          }}
          placeholder={`Add new ${type.toLowerCase()}...`}
          className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
          onKeyDown={(e) => e.key === 'Enter' && addCard(type)}
        />
        <button
          onClick={() => addCard(type)}
          className="bg-slate-700 hover:bg-slate-600 text-slate-200 p-2 rounded transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>
      <div className="space-y-1 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {cards.map(card => (
          <div key={card.id} className="flex items-center justify-between bg-slate-800/50 p-2 rounded group border border-transparent hover:border-slate-700">
            <span className="text-sm">{card.name}</span>
            <button
              onClick={() => removeCard(card.id, type)}
              className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-amber-500 mb-2 tracking-wider">CASE SETUP</h1>
        <p className="text-slate-400">Configure players and evidence cards.</p>
      </header>

      <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-xl">
        <div className="flex border-b border-slate-700 overflow-x-auto scrollbar-hide">
          {(['players', 'suspects', 'weapons', 'rooms'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setNewItemName(''); }}
              className={`px-4 py-3 text-sm font-medium uppercase tracking-wider transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-amber-500 text-slate-900'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6 bg-slate-900 min-h-[400px]">
          {activeTab === 'players' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  placeholder="Enter player name (in turn order)..."
                  className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                  onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
                />
                <button
                  onClick={addPlayer}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded font-medium transition-colors"
                >
                  Add
                </button>
              </div>
              
              <div className="space-y-2 mt-4">
                {players.map((player, idx) => (
                  <div key={player.id} className="flex items-center gap-3 bg-slate-800 p-3 rounded border border-slate-700">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-xs font-mono text-slate-300">
                      {idx + 1}
                    </div>
                    <div className={`w-3 h-3 rounded-full ${player.color}`}></div>
                    <span className="flex-1 font-medium">{player.name}</span>
                    <button
                      onClick={() => removePlayer(player.id)}
                      className="text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                {players.length === 0 && (
                   <div className="text-center text-slate-500 py-8 italic">No players added yet.</div>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-4 text-center">
                Make sure to add players in the correct turn order!
              </p>
            </div>
          )}

          {activeTab === 'suspects' && renderCardList(suspects, CardType.SUSPECT)}
          {activeTab === 'weapons' && renderCardList(weapons, CardType.WEAPON)}
          {activeTab === 'rooms' && renderCardList(rooms, CardType.ROOM)}
        </div>

        <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-end">
          <button
            onClick={() => canStart && onStartGame(players, [...suspects, ...weapons, ...rooms])}
            disabled={!canStart}
            className={`flex items-center gap-2 px-6 py-3 rounded font-bold uppercase tracking-wider transition-all ${
              canStart
                ? 'bg-amber-500 text-slate-900 hover:bg-amber-400 shadow-lg shadow-amber-500/20'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            Start Investigation <Play size={18} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
};