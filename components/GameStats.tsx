
import React from 'react';
import { Coins, Shield, Flame, TrendingUp, User, Zap, Check, Lock } from 'lucide-react';
import { PlayerState } from '../types';

interface GameStatsProps {
  player: PlayerState;
  round: number;
  maxRounds: number;
  compact?: boolean;
  isActive?: boolean;
}

export const GameStats: React.FC<GameStatsProps> = ({ player, round, maxRounds, compact = false, isActive = false }) => {
  const isHighStreak = player.streak > 2;

  if (compact) {
    return (
      <div className={`flex flex-col bg-slate-800 rounded-xl border transition-all duration-300 w-full overflow-hidden ${isActive ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.2)] scale-[1.02]' : 'border-slate-700 opacity-80'}`}>
        <div className={`px-3 py-2 flex items-center justify-between ${isActive ? 'bg-slate-700/50' : ''}`}>
             <div className="flex items-center gap-2">
                <User size={14} className={isActive ? "text-yellow-400" : "text-slate-500"} />
                <span className={`font-bold text-sm ${isActive ? 'text-white' : 'text-slate-400'}`}>{player.name}</span>
            </div>
            <div className="flex items-center gap-1 text-yellow-400 text-sm font-bold">
                <Coins size={14} /> {player.money}
            </div>
        </div>
        
        <div className="px-3 py-2 border-t border-slate-700/50 flex justify-between items-center bg-slate-900/30 text-xs">
             <div className="flex gap-2">
                {player.hasUsedPowerUp ? (
                   <span className="flex items-center gap-1 text-slate-500 font-bold">
                      <Lock size={12} /> ABILITY USED
                   </span>
                ) : (
                    <span className="flex items-center gap-1 text-green-400 font-bold animate-pulse">
                      <Zap size={12} /> ABILITY READY
                   </span>
                )}
             </div>
             <div className={`${isHighStreak ? 'text-orange-500' : 'text-slate-500'} font-bold flex items-center gap-1`}>
                <Flame size={12} /> {player.streak}
             </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 w-full mb-6">
      {/* Money */}
      <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center justify-center shadow-lg">
        <span className="text-xs text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
          <Coins size={12} /> Balance
        </span>
        <div className="flex items-center gap-1 text-yellow-400 font-bold text-xl">
          <span>{player.money}</span>
        </div>
      </div>

      {/* Round */}
      <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center justify-center shadow-lg">
        <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Round</span>
        <div className="flex items-center gap-1 text-blue-400 font-bold text-xl">
          <TrendingUp size={20} />
          <span>{round} <span className="text-sm text-slate-500">/ {maxRounds}</span></span>
        </div>
      </div>

      {/* Streak/Shield */}
      <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center justify-center relative overflow-hidden shadow-lg">
        <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Streak</span>
        <div className="flex items-center gap-2 font-bold text-xl">
          {player.shield ? (
             <span className="text-indigo-400 flex items-center gap-1 animate-pulse">
               <Shield size={20} fill="currentColor" />
               <span>SAFE</span>
             </span>
          ) : (
            <span className={`${isHighStreak ? 'text-orange-500' : 'text-slate-200'} flex items-center gap-1`}>
              <Flame size={20} className={isHighStreak ? 'animate-bounce' : ''} />
              <span>{player.streak}</span>
            </span>
          )}
        </div>
        {/* Progress to Bonus */}
        {!player.shield && (
          <div className="absolute bottom-0 left-0 h-1 bg-orange-500 transition-all" style={{ width: `${(player.streak % 3) * 33.33}%` }} />
        )}
      </div>
    </div>
  );
};
