
import React from 'react';
import { Trophy, Swords, Clock } from 'lucide-react';
import { MatchRecord } from '../types';

interface LeaderboardProps {
  matches: MatchRecord[];
  className?: string;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ matches, className = '' }) => {
  return (
    <div className={`flex flex-col bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden backdrop-blur-sm ${className}`}>
      <div className="p-4 border-b border-slate-700 bg-slate-800/80 flex justify-between items-center sticky top-0 z-10 shrink-0">
        <div className="flex items-center gap-2 font-black text-orange-400 uppercase tracking-wider text-sm">
          <Trophy size={16} /> Battle History
        </div>
      </div>

      <div className="overflow-y-auto p-3 space-y-2 flex-1 custom-scrollbar">
        {matches.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-4 gap-2 opacity-60">
            <Swords size={32} />
            <p className="text-xs font-bold">No battles recorded yet.</p>
          </div>
        ) : (
          matches.slice().reverse().map((match) => (
            <div key={match.id} className="bg-slate-900/50 rounded-xl p-3 border border-slate-700/50 hover:border-slate-600 transition-colors animate-in slide-in-from-left-2 duration-300">
              <div className="flex justify-between items-center mb-2 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                 <span className="flex items-center gap-1"><Clock size={10}/> {new Date(match.timestamp).toLocaleDateString()}</span>
                 {match.winnerName ? <span className="text-yellow-500/80">Winner: {match.winnerName}</span> : <span>Draw</span>}
              </div>
              
              <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
                {/* P1 */}
                <div className={`text-left ${match.winnerName === match.p1Name ? 'opacity-100' : 'opacity-60'}`}>
                   <div className={`text-xs font-bold truncate ${match.winnerName === match.p1Name ? 'text-indigo-400' : 'text-slate-400'}`}>
                     {match.p1Name}
                   </div>
                   <div className="text-sm font-black text-white">{match.p1Score}</div>
                </div>

                <div className="text-slate-600 text-xs font-black px-2">VS</div>

                {/* P2 */}
                <div className={`text-right ${match.winnerName === match.p2Name ? 'opacity-100' : 'opacity-60'}`}>
                   <div className={`text-xs font-bold truncate ${match.winnerName === match.p2Name ? 'text-orange-400' : 'text-slate-400'}`}>
                     {match.p2Name}
                   </div>
                   <div className="text-sm font-black text-white">{match.p2Score}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
