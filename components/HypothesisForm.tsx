import React, { useState } from 'react';
import { Player, Card, CardType, LogEntry } from '../types';
import { AlertCircle, User, Search, EyeOff, Eye } from 'lucide-react';

interface HypothesisFormProps {
  players: Player[];
  cards: Card[];
  onSubmit: (entry: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  onCancel: () => void;
}

export const HypothesisForm: React.FC<HypothesisFormProps> = ({ players, cards, onSubmit, onCancel }) => {
  const [askerId, setAskerId] = useState<string>(players[0]?.id || '');
  const [suspectId, setSuspectId] = useState<string>(cards.find(c => c.type === CardType.SUSPECT)?.id || '');
  const [weaponId, setWeaponId] = useState<string>(cards.find(c => c.type === CardType.WEAPON)?.id || '');
  const [roomId, setRoomId] = useState<string>(cards.find(c => c.type === CardType.ROOM)?.id || '');
  
  // Responder logic
  const [hasResponder, setHasResponder] = useState<boolean>(false);
  const [responderId, setResponderId] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askerId || !suspectId || !weaponId || !roomId) return;
    if (hasResponder && !responderId) return;

    onSubmit({
      askerId,
      suspectId,
      weaponId,
      roomId,
      responderId: hasResponder ? responderId : null
    });
  };

  const getCardsByType = (type: CardType) => cards.filter(c => c.type === type);

  // Available responders (everyone except asker)
  const availableResponders = players.filter(p => p.id !== askerId);

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-4">
      <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
        <Search size={20} className="text-amber-500" />
        Record Hypothesis
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Asker */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Who is asking?</label>
          <select 
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 focus:border-amber-500 outline-none"
            value={askerId}
            onChange={(e) => {
              setAskerId(e.target.value);
              // Reset responder if it becomes the asker
              if (e.target.value === responderId) setResponderId('');
            }}
          >
            {players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Suspect</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-sm focus:border-amber-500 outline-none"
                    value={suspectId}
                    onChange={(e) => setSuspectId(e.target.value)}
                >
                    {getCardsByType(CardType.SUSPECT).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Weapon</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-sm focus:border-amber-500 outline-none"
                    value={weaponId}
                    onChange={(e) => setWeaponId(e.target.value)}
                >
                    {getCardsByType(CardType.WEAPON).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Room</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 text-sm focus:border-amber-500 outline-none"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                >
                    {getCardsByType(CardType.ROOM).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
        </div>

        {/* Outcome */}
        <div className="bg-slate-900/50 p-4 rounded border border-slate-700/50">
           <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Outcome</label>
           <div className="flex gap-2 mb-3">
                <button
                    type="button"
                    onClick={() => setHasResponder(false)}
                    className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2 ${!hasResponder ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                >
                    <EyeOff size={16} /> No One Showed
                </button>
                <button
                    type="button"
                    onClick={() => setHasResponder(true)}
                    className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2 ${hasResponder ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                >
                    <Eye size={16} /> Someone Showed
                </button>
           </div>

           {hasResponder && (
               <div className="animate-in fade-in zoom-in-95 duration-200">
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Who showed a card?</label>
                    <select 
                        className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-slate-200 focus:border-amber-500 outline-none"
                        value={responderId}
                        onChange={(e) => setResponderId(e.target.value)}
                        required={hasResponder}
                    >
                        <option value="">Select player...</option>
                        {availableResponders.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
               </div>
           )}
        </div>

        <div className="flex gap-3 mt-6">
            <button 
                type="button" 
                onClick={onCancel}
                className="flex-1 py-3 text-slate-400 hover:text-slate-200 font-medium transition-colors"
            >
                Cancel
            </button>
            <button 
                type="submit"
                className="flex-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-900 font-bold py-3 rounded shadow-lg transition-all"
            >
                Confirm Log
            </button>
        </div>

      </form>
    </div>
  );
};