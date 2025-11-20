import React from 'react';
import { ArrowUp, ArrowDown, CloudFog, Activity } from 'lucide-react';
import { Volatility } from '../types';
import { Tooltip } from './Tooltip';

interface ProbabilityBarProps {
  upProb: number; // 0-1
  isFoggy: boolean;
  volatility?: Volatility;
}

export const ProbabilityBar: React.FC<ProbabilityBarProps> = ({ upProb, isFoggy, volatility = Volatility.LOW }) => {
  const upPercent = Math.max(5, Math.min(95, Math.round(upProb * 100))); // Clamp visual between 5-95
  const downPercent = 100 - upPercent;

  const getVolatilityColor = () => {
    if (volatility === Volatility.HIGH) return 'text-purple-400 animate-pulse';
    if (volatility === Volatility.MEDIUM) return 'text-yellow-400';
    return 'text-slate-400';
  };
  
  const getVolatilityLabel = () => {
    if (volatility === Volatility.HIGH) return 'HIGH VOLATILITY (2.5x Returns)';
    if (volatility === Volatility.MEDIUM) return 'MED VOLATILITY (1.5x Returns)';
    return 'LOW VOLATILITY';
  };

  if (isFoggy) {
    return (
      <div className="w-full p-6 bg-slate-800/50 rounded-2xl border border-slate-700 flex flex-col items-center justify-center gap-3 animate-pulse relative overflow-hidden">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 animate-spin-slow"></div>
        <CloudFog className="w-12 h-12 text-slate-400 relative z-10" />
        <span className="text-slate-400 font-mono text-lg tracking-widest relative z-10">MARKET DATA OBSCURED</span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex justify-between items-end">
        <div className="flex justify-between text-sm font-bold tracking-wide w-full">
            <div className="flex items-center gap-1 text-green-400">
            <ArrowUp size={16} />
            <span>UP: {upPercent}%</span>
            </div>
            
            <Tooltip content="Volatility multiplies potential Profits and Losses. High Volatility = High Risk, High Reward.">
                <div className={`text-xs font-bold flex items-center gap-1 cursor-help ${getVolatilityColor()}`}>
                    <Activity size={12} />
                    {getVolatilityLabel()}
                </div>
            </Tooltip>

            <div className="flex items-center gap-1 text-red-400">
            <span>DOWN: {downPercent}%</span>
            <ArrowDown size={16} />
            </div>
        </div>
      </div>
      
      <div className="h-8 w-full bg-slate-800 rounded-full overflow-hidden flex border border-slate-700 relative shadow-inner">
        {/* Up Section */}
        <div 
          className="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all duration-1000 ease-in-out relative group"
          style={{ width: `${upPercent}%` }}
        >
          <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] transition-all" />
        </div>
        
        {/* Down Section */}
        <div 
          className="h-full bg-gradient-to-l from-red-600 to-red-400 transition-all duration-1000 ease-in-out relative group"
          style={{ width: `${downPercent}%` }}
        >
             <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] transition-all" />
        </div>

        {/* Drifting Marker */}
        <div className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_white] z-10 transition-all duration-1000 ease-in-out"
             style={{ left: `${upPercent}%` }} 
        />
      </div>
      
      {/* Tick Marks */}
      <div className="w-full flex justify-between px-1">
          {[0, 25, 50, 75, 100].map(tick => (
              <div key={tick} className="h-1 w-0.5 bg-slate-700" />
          ))}
      </div>
    </div>
  );
};