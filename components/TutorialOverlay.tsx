
import React from 'react';
import { X, TrendingUp, Shield, Zap, ArrowBigUp, ArrowBigDown, Minus, HelpCircle, Swords, Activity, ChevronsUp } from 'lucide-react';
import { Button } from './Button';

interface TutorialOverlayProps {
  onClose: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-800 w-full max-w-lg rounded-2xl border border-slate-700 shadow-2xl flex flex-col max-h-[90vh] relative ring-1 ring-slate-700/50">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-800/50 rounded-t-2xl">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="text-indigo-400" /> Market Rules
          </h2>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white hover:bg-slate-700 p-1 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-8 text-slate-300 leading-relaxed">
          
          {/* Section 1: The Goal */}
          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">The Goal</h3>
            <p className="text-sm">
              Survive <strong>10 rounds</strong>. Start with 100 coins. Predict market moves to profit. In PVP, bankrupt your opponent!
            </p>
          </section>

          {/* Game Modes */}
           <section className="space-y-3">
             <h3 className="text-white font-bold text-lg">Game Modes</h3>
             <div className="grid grid-cols-1 gap-2 text-sm">
                 <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                     <span className="text-indigo-400 font-bold">Solo Trader:</span> Beat the market.
                 </div>
                 <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                     <span className="text-orange-400 font-bold flex items-center gap-1"><Swords size={14}/> PVP (Trading Trials):</span> 
                     Pass the device. Use power-ups to manipulate odds against your friend.
                 </div>
             </div>
          </section>

          {/* Section 2: Controls */}
          <section className="space-y-3">
             <h3 className="text-white font-bold text-lg">Actions</h3>
             <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                   <div className="bg-green-500/20 p-2 rounded-lg text-green-400 shrink-0">
                     <ArrowBigUp size={24} fill="currentColor" />
                   </div>
                   <div>
                     <div className="text-white font-bold text-sm">BUY</div>
                     <div className="text-xs text-slate-400">Win if UP. Adds to Bullish Momentum.</div>
                   </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                   <div className="bg-red-500/20 p-2 rounded-lg text-red-400 shrink-0">
                     <ArrowBigDown size={24} fill="currentColor" />
                   </div>
                   <div>
                     <div className="text-white font-bold text-sm">SHORT</div>
                     <div className="text-xs text-slate-400">Win if DOWN. Adds to Bearish Momentum.</div>
                   </div>
                </div>
             </div>
          </section>

          {/* Section 3: Advanced Mechanics */}
          <section className="grid grid-cols-1 gap-4">
             <div className="bg-indigo-500/10 p-4 rounded-xl border border-indigo-500/20 space-y-2">
                <h4 className="text-indigo-400 font-bold flex items-center gap-2 text-sm">
                   <ChevronsUp size={16} /> Special Abilities
                </h4>
                <p className="text-xs text-indigo-200/80 font-bold">
                   ⚠️ Choose wisely: You can only use ONE power-up per entire game.
                </p>
                <ul className="text-xs text-indigo-200/80 list-disc ml-4 space-y-1">
                    <li><strong>PUMP:</strong> Increases UP probability by 15%.</li>
                    <li><strong>DUMP:</strong> Increases DOWN probability by 15%.</li>
                    <li><strong>JAM:</strong> Hides probability (Fog of War) for this round.</li>
                </ul>
             </div>
             <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/30 space-y-2">
                <h4 className="text-slate-300 font-bold flex items-center gap-2 text-sm">
                   <Activity size={16} /> Market Forces
                </h4>
                <p className="text-xs text-slate-400">
                   <strong>Momentum:</strong> Heavy buying makes future rounds more likely to go UP.
                   <br/>
                   <strong>Volatility:</strong> High volatility stocks have 2x-3x profit/loss potential.
                </p>
             </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-700 bg-slate-800/50 rounded-b-2xl">
           <Button onClick={onClose} size="lg" className="w-full shadow-xl shadow-indigo-500/10">
             I'm Ready!
           </Button>
        </div>
      </div>
    </div>
  );
};
