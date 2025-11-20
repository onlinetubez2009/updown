
import React, { useState, useEffect, useRef } from 'react';
import { 
  GameState, Stock, StockType, GameAction, MarketDirection, 
  SpecialEvent, RoundResult, GameMode, PlayerState, Volatility, PlayerPowerUps, MatchRecord
} from './types';
import { 
  INITIAL_MONEY, MAX_ROUNDS, WIN_AMOUNT, LOSS_AMOUNT, 
  STOCK_CONFIG, getRandomStockName, STREAK_BONUS, STREAK_THRESHOLD,
  MOMENTUM_DECAY, MOMENTUM_CAP, INITIAL_POWERUPS
} from './constants';
import { Button } from './components/Button';
import { ProbabilityBar } from './components/ProbabilityBar';
import { GameStats } from './components/GameStats';
import { TutorialOverlay } from './components/TutorialOverlay';
import { Tooltip } from './components/Tooltip';
import { Leaderboard } from './components/Leaderboard';
import { playSound, soundManager } from './utils/sound';
import { 
  ArrowBigUp, ArrowBigDown, Minus, Play, RotateCcw, 
  Trophy, AlertTriangle, Zap, EyeOff, ShieldCheck,
  Coins, TrendingUp, HelpCircle, User, Swords, 
  ChevronsUp, ChevronsDown, Activity, Info, Menu, Volume2, VolumeX, Settings
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

export default function App() {
  const [showTutorial, setShowTutorial] = useState(false);
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>([]);
  const [showMobileLeaderboard, setShowMobileLeaderboard] = useState(false);
  
  // Audio Settings
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  // Name Input State
  const [p1Name, setP1Name] = useState('Player 1');
  const [p2Name, setP2Name] = useState('Player 2');

  const [state, setState] = useState<GameState>({
    status: 'START',
    mode: GameMode.SOLO,
    round: 1,
    maxRounds: MAX_ROUNDS,
    history: [],
    currentStock: null,
    currentEvent: SpecialEvent.NONE,
    lastResult: null,
    players: [],
    activePlayerIndex: 0,
    roundStartPlayerIndex: 0,
    marketMomentum: 0,
  });

  // Load History
  useEffect(() => {
    const savedHistory = localStorage.getItem('updown_match_history');
    if (savedHistory) {
      try {
        setMatchHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse match history", e);
      }
    }
  }, []);

  // Audio Init & Sync
  useEffect(() => {
    if (hasInteracted) {
        soundManager.setVolume(volume);
        soundManager.toggleMute(isMuted);
        
        // Start music if in a game mode or menu
        if (state.status !== 'START' || hasInteracted) {
            soundManager.startMusic();
        }
    }
  }, [volume, isMuted, hasInteracted, state.status]);

  const handleInteraction = () => {
      if (!hasInteracted) {
          setHasInteracted(true);
          soundManager.init();
          soundManager.startMusic();
      }
  };

  const toggleMute = () => {
      setIsMuted(!isMuted);
      soundManager.toggleMute(!isMuted);
  };

  const saveMatch = (p1: PlayerState, p2: PlayerState) => {
    const winnerName = p1.money > p2.money ? p1.name : p2.money > p1.money ? p2.name : null;
    const record: MatchRecord = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      p1Name: p1.name,
      p1Score: p1.money,
      p2Name: p2.name,
      p2Score: p2.money,
      winnerName
    };

    const newHistory = [...matchHistory, record];
    setMatchHistory(newHistory);
    localStorage.setItem('updown_match_history', JSON.stringify(newHistory));
  };

  // --- Logic Helpers ---

  const createPlayer = (id: number, name: string): PlayerState => ({
    id,
    name: name || `Player ${id + 1}`,
    money: INITIAL_MONEY,
    streak: 0,
    shield: false,
    lastAction: null,
    lastProfit: 0,
    powerUps: { ...INITIAL_POWERUPS },
    hasUsedPowerUp: false
  });

  const generateStock = (round: number, currentMomentum: number): { stock: Stock, event: SpecialEvent } => {
    // Determine Event
    let event = SpecialEvent.NONE;
    // Random event approx every 3 rounds but randomized
    if (Math.random() < 0.35 && round > 1) {
      const events = [
        SpecialEvent.BOOSTER,
        SpecialEvent.PANIC,
        SpecialEvent.DOUBLE_PROFIT,
        SpecialEvent.FOG_OF_WAR
      ];
      event = events[Math.floor(Math.random() * events.length)];
    }

    // Determine Type
    const types = Object.values(StockType);
    const type = types[Math.floor(Math.random() * types.length)];
    const config = STOCK_CONFIG[type];
    
    // Base Prob with wider drift range (Noise)
    const drift = (Math.random() * 0.2) - 0.1; // +/- 10% noise
    let baseUpProb = config.min + Math.random() * (config.max - config.min) + drift;
    
    // Apply Market Momentum (Player Influence)
    const momentumEffect = Math.max(-MOMENTUM_CAP, Math.min(MOMENTUM_CAP, currentMomentum));
    baseUpProb += momentumEffect;

    // Determine Volatility (Price swing magnitude)
    let volatility = Volatility.LOW;
    const volRoll = Math.random();
    if (type === StockType.CHAOS || volRoll > 0.8) volatility = Volatility.HIGH;
    else if (type === StockType.RISK || volRoll > 0.5) volatility = Volatility.MEDIUM;

    // Apply Event Modifiers to ACTUAL probability
    let actualUpProb = baseUpProb;
    if (event === SpecialEvent.BOOSTER) actualUpProb += 0.15;
    if (event === SpecialEvent.PANIC) actualUpProb -= 0.15;

    // Clamp
    actualUpProb = Math.max(0.05, Math.min(0.95, actualUpProb));

    return {
      stock: {
        name: getRandomStockName(),
        type,
        price: Math.floor(Math.random() * 100) + 50,
        baseUpProb,
        actualUpProb,
        volatility
      },
      event
    };
  };

  const startModeSelect = () => {
    handleInteraction();
    playSound.click();
    setState(prev => ({ ...prev, status: 'MODE_SELECT' }));
  };

  const goToNameEntry = (mode: GameMode) => {
    handleInteraction();
    playSound.click();
    if (mode === GameMode.SOLO) {
      startGame(GameMode.SOLO, 'Trader', '');
    } else {
      setState(prev => ({ ...prev, mode: GameMode.PVP, status: 'NAME_ENTRY' }));
    }
  };

  const startGame = (mode: GameMode, p1: string, p2: string) => {
    handleInteraction();
    playSound.click();
    const { stock, event } = generateStock(1, 0);
    if (event !== SpecialEvent.NONE) playSound.event();

    const players = mode === GameMode.SOLO 
      ? [createPlayer(0, p1)] 
      : [createPlayer(0, p1), createPlayer(1, p2)];

    setState({
      status: 'PLAYING',
      mode,
      round: 1,
      maxRounds: MAX_ROUNDS,
      history: [],
      currentStock: stock,
      currentEvent: event,
      currentStockPrice: stock.price, 
      lastResult: null,
      players,
      activePlayerIndex: 0,
      roundStartPlayerIndex: 0,
      marketMomentum: 0
    } as any);
  };

  const usePowerUp = (type: 'pump' | 'dump' | 'jam') => {
    handleInteraction();
    if (!state.currentStock) return;
    const pIdx = state.activePlayerIndex;
    const player = state.players[pIdx];

    if (player.hasUsedPowerUp) return; 

    playSound.powerup();

    const updatedPlayers = [...state.players];
    updatedPlayers[pIdx] = {
        ...player,
        hasUsedPowerUp: true,
        powerUps: { pump: 0, dump: 0, jam: 0 } 
    };

    let newEvent = state.currentEvent;
    let newStock = { ...state.currentStock };

    // Effect applied immediately
    if (type === 'pump') {
        newStock.actualUpProb = Math.min(0.99, newStock.actualUpProb + 0.15);
    } else if (type === 'dump') {
        newStock.actualUpProb = Math.max(0.01, newStock.actualUpProb - 0.15);
    } else if (type === 'jam') {
        newEvent = SpecialEvent.FOG_OF_WAR; 
    }

    setState(prev => ({
        ...prev,
        players: updatedPlayers,
        currentStock: newStock,
        currentEvent: newEvent
    }));
  };

  const handleAction = (action: GameAction) => {
    handleInteraction();
    if (!state.currentStock) return;
    
    if (action === GameAction.BUY) playSound.buy();
    else if (action === GameAction.SHORT) playSound.short();
    else playSound.click();

    const updatedPlayers = [...state.players];
    updatedPlayers[state.activePlayerIndex].lastAction = action;

    if (state.mode === GameMode.PVP) {
        const allActed = updatedPlayers.every(p => p.lastAction !== null);
        if (!allActed) {
             const nextIdx = state.activePlayerIndex === 0 ? 1 : 0;
             setState(prev => ({
                ...prev,
                players: updatedPlayers,
                status: 'TURN_TRANSITION',
                activePlayerIndex: nextIdx
             }));
             return;
        }
    }

    calculateRoundResult(updatedPlayers);
  };

  const calculateRoundResult = (currentPlayers: PlayerState[]) => {
    if (!state.currentStock) return;

    const isUp = Math.random() < state.currentStock.actualUpProb;
    const outcome = isUp ? MarketDirection.UP : MarketDirection.DOWN;
    const volatilityMult = state.currentStock.volatility;

    let momentumDelta = 0;
    currentPlayers.forEach(p => {
        if (p.lastAction === GameAction.BUY) momentumDelta += 0.1;
        if (p.lastAction === GameAction.SHORT) momentumDelta -= 0.1;
    });
    const newMomentum = (state.marketMomentum * MOMENTUM_DECAY) + momentumDelta;

    const playerResults = currentPlayers.map(player => {
      const action = player.lastAction!;
      let profit = 0;
      let shieldUsed = false;
      let newStreak = player.streak;
      let newShield = player.shield;
      let newMoney = player.money;

      const baseWin = (state.currentEvent === SpecialEvent.DOUBLE_PROFIT ? WIN_AMOUNT * 2 : WIN_AMOUNT) * volatilityMult;
      const baseLoss = LOSS_AMOUNT * volatilityMult;

      if (action === GameAction.BUY) {
        if (outcome === MarketDirection.UP) {
          profit = baseWin;
          newStreak++;
        } else {
          profit = -baseLoss;
          newStreak = 0;
        }
      } else if (action === GameAction.SHORT) {
        if (outcome === MarketDirection.DOWN) {
          profit = baseWin;
          newStreak++;
        } else {
          profit = -baseLoss;
          newStreak = 0;
        }
      } else {
        profit = 0;
        newStreak = 0;
      }
      
      profit = Math.round(profit);

      if (profit < 0 && player.shield) {
        profit = 0;
        shieldUsed = true;
        newShield = false;
      }

      newMoney += profit;

      if (profit > 0 && newStreak > 0 && newStreak % STREAK_THRESHOLD === 0) {
        if (!newShield) {
            newShield = true;
        } else {
            newMoney += STREAK_BONUS;
        }
      }

      return {
        playerId: player.id,
        action,
        profit,
        balanceAfter: newMoney,
        streak: newStreak,
        shieldUsed,
        newShield
      };
    });

    const anyWin = playerResults.some(r => r.profit > 0);
    const anyLoss = playerResults.some(r => r.profit < 0);
    const anyShield = playerResults.some(r => r.shieldUsed);
    
    setTimeout(() => {
        if (anyShield) playSound.shield();
        else if (anyWin) playSound.win();
        else if (anyLoss) playSound.loss();
    }, 200);

    const nextPlayers = currentPlayers.map(p => {
      const res = playerResults.find(r => r.playerId === p.id)!;
      return {
        ...p,
        money: res.balanceAfter,
        streak: res.streak,
        shield: res.newShield,
        lastAction: null,
        lastProfit: res.profit
      };
    });

    const result: RoundResult = {
      roundNumber: state.round,
      stock: state.currentStock,
      outcome,
      event: state.currentEvent,
      momentumShift: momentumDelta,
      playerResults: playerResults.map(r => ({
        playerId: r.playerId,
        action: r.action,
        profit: r.profit,
        balanceAfter: r.balanceAfter,
        streak: r.streak,
        shieldUsed: r.shieldUsed
      }))
    };

    setState(prev => ({
      ...prev,
      players: nextPlayers,
      history: [...prev.history, result],
      lastResult: result,
      status: 'ROUND_RESULT',
      marketMomentum: newMomentum
    }));
  };

  const nextRound = () => {
    handleInteraction();
    playSound.click();
    if (state.round >= state.maxRounds) {
      if (state.mode === GameMode.PVP) {
         saveMatch(state.players[0], state.players[1]);
      }
      setState(prev => ({ ...prev, status: 'GAME_OVER' }));
    } else {
      const nextRoundNum = state.round + 1;
      const { stock, event } = generateStock(nextRoundNum, state.marketMomentum);
      if (event !== SpecialEvent.NONE) playSound.event();
      
      const nextStartPlayer = state.mode === GameMode.PVP ? (state.roundStartPlayerIndex === 0 ? 1 : 0) : 0;

      setState(prev => ({
        ...prev,
        round: nextRoundNum,
        currentStock: stock,
        currentEvent: event,
        status: 'PLAYING',
        lastResult: null,
        activePlayerIndex: nextStartPlayer,
        roundStartPlayerIndex: nextStartPlayer
      }));
    }
  };

  // --- Render Content Blocks ---

  const renderEventBadge = (event: SpecialEvent) => {
    if (event === SpecialEvent.NONE) return null;
    
    const config = {
      [SpecialEvent.BOOSTER]: { icon: Zap, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'BOOSTER: UP Odds +15%' },
      [SpecialEvent.PANIC]: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'PANIC: DOWN Odds +15%' },
      [SpecialEvent.DOUBLE_PROFIT]: { icon: Coins, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', label: 'GOLD RUSH: Profits x2' },
      [SpecialEvent.FOG_OF_WAR]: { icon: EyeOff, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30', label: 'FOG OF WAR: Blind Trading' },
    }[event];

    if (!config) return null;
    const Icon = config.icon;

    return (
      <div className={`flex items-center gap-3 p-2 lg:p-3 rounded-lg border ${config.border} ${config.bg} animate-in fade-in slide-in-from-top-4 duration-500`}>
        <div className={`p-1.5 rounded-full bg-slate-900/50 ${config.color}`}>
            <Icon size={16} />
        </div>
        <span className={`font-bold text-xs lg:text-sm ${config.color}`}>{config.label}</span>
      </div>
    );
  };

  const renderGameScreen = () => {
    const activePlayer = state.players[state.activePlayerIndex];
    const isFoggy = state.currentEvent === SpecialEvent.FOG_OF_WAR;

    if (state.status === 'TURN_TRANSITION') {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
                <div className="animate-pulse mb-8">
                    <Swords size={80} className="text-orange-500 opacity-80" />
                </div>
                <h2 className="text-2xl font-bold text-slate-400 mb-2">Pass Device to</h2>
                <h1 className="text-5xl font-black text-orange-400 mb-12 tracking-tight">{state.players[state.activePlayerIndex].name}</h1>
                <Button size="lg" onClick={() => {
                    handleInteraction();
                    playSound.click();
                    setState(prev => ({ ...prev, status: 'PLAYING' }));
                }} className="w-full max-w-xs">
                    READY <Play size={20} fill="currentColor"/>
                </Button>
            </div>
        );
    }

    return (
      <div className="flex flex-col h-full w-full max-w-6xl mx-auto p-2 lg:p-6 gap-4 animate-in fade-in duration-500">
         {/* Top Stats Bar */}
         <div className="flex flex-col md:flex-row gap-2 shrink-0">
            {state.mode === GameMode.SOLO ? (
                <GameStats 
                    player={state.players[0]}
                    round={state.round} 
                    maxRounds={state.maxRounds} 
                    compact
                    isActive
                />
            ) : (
                <div className="grid grid-cols-2 gap-2 w-full">
                    <GameStats player={state.players[0]} round={state.round} maxRounds={state.maxRounds} compact isActive={state.activePlayerIndex === 0} />
                    <GameStats player={state.players[1]} round={state.round} maxRounds={state.maxRounds} compact isActive={state.activePlayerIndex === 1} />
                </div>
            )}
         </div>

         {/* Main Game Grid */}
         <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 overflow-hidden">
            
            {/* Left Column: Stock Card */}
            {/* NOTE: Removed overflow-hidden here to allow tooltips to show. Clipping handled by inner bg div. */}
            <div className={`bg-slate-800 rounded-3xl relative shadow-2xl flex flex-col transition-all duration-500 
                ${state.status === 'PLAYING' && state.mode === GameMode.PVP ? (activePlayer.id === 0 ? 'ring-2 ring-indigo-500/50' : 'ring-2 ring-orange-500/50') : ''}`}>
                
                {/* Background & Clipping Container */}
                <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none z-0 border border-slate-700">
                   {/* PvP Turn Badge - Absolute inside clipping */}
                   {state.mode === GameMode.PVP && state.status === 'PLAYING' && (
                       <div className={`absolute top-0 left-0 px-4 py-1 rounded-br-2xl text-xs font-bold uppercase tracking-widest z-10 ${activePlayer.id === 0 ? 'bg-indigo-500 text-white' : 'bg-orange-500 text-slate-900'}`}>
                           {activePlayer.name}'s Turn
                       </div>
                   )}
                </div>

                {/* Main Content - Relative Z-10 (No Clipping) */}
                <div className="relative z-10 p-4 lg:p-8 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-6 mt-2">
                    <div>
                            <h2 className="text-4xl lg:text-5xl font-black text-white tracking-tight mb-2 flex items-center gap-3">
                                {state.currentStock?.name}
                            </h2>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider 
                                    ${state.currentStock?.type === StockType.STABLE ? 'bg-blue-500/20 text-blue-400' : 
                                    state.currentStock?.type === StockType.RISK ? 'bg-yellow-500/20 text-yellow-400' : 
                                    'bg-purple-500/20 text-purple-400'}`}>
                                    {state.currentStock?.type}
                                </span>
                                {renderEventBadge(state.currentEvent)}
                            </div>
                    </div>
                    
                    <div className="text-right">
                            <Tooltip content="Price increases +10 on UP, decreases -10 on DOWN." position="bottom" align="end">
                                <div className="group cursor-help bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                                    <div className="text-xs text-slate-400 font-bold uppercase mb-1 flex items-center justify-end gap-1">Price <Info size={10}/></div>
                                    <div className="text-3xl font-mono text-white group-hover:text-indigo-300 transition-colors">${state.currentStock?.price}</div>
                                </div>
                            </Tooltip>
                    </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-center relative p-4 bg-slate-900/30 rounded-2xl border border-slate-700/30">
                        <ProbabilityBar 
                            upProb={state.currentStock?.actualUpProb || 0.5} 
                            isFoggy={isFoggy}
                            volatility={state.currentStock?.volatility}
                        />
                        
                        {/* Power Up Controls */}
                        {state.status === 'PLAYING' && (
                            <div className="flex justify-center gap-3 mt-8">
                                <Tooltip content="Instantly adds +15% to UP probability.">
                                <button 
                                    onClick={() => usePowerUp('pump')}
                                    disabled={activePlayer.hasUsedPowerUp}
                                    className={`px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 border-2 transition-all transform active:scale-95 ${!activePlayer.hasUsedPowerUp ? 'border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20 hover:border-green-500' : 'border-slate-700 bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'}`}
                                >
                                    <ChevronsUp size={16} /> PUMP
                                </button>
                                </Tooltip>
                                
                                <Tooltip content="Hides probabilities from your opponent for this round.">
                                <button 
                                    onClick={() => usePowerUp('jam')}
                                    disabled={activePlayer.hasUsedPowerUp}
                                    className={`px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 border-2 transition-all transform active:scale-95 ${!activePlayer.hasUsedPowerUp ? 'border-purple-500/30 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:border-purple-500' : 'border-slate-700 bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'}`}
                                >
                                    <EyeOff size={16} /> JAM
                                </button>
                                </Tooltip>

                                <Tooltip content="Instantly adds +15% to DOWN probability.">
                                <button 
                                    onClick={() => usePowerUp('dump')}
                                    disabled={activePlayer.hasUsedPowerUp}
                                    className={`px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 border-2 transition-all transform active:scale-95 ${!activePlayer.hasUsedPowerUp ? 'border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:border-red-500' : 'border-slate-700 bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'}`}
                                >
                                    <ChevronsDown size={16} /> DUMP
                                </button>
                                </Tooltip>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Column: Actions */}
            {state.status === 'PLAYING' ? (
                 <div className="flex flex-col gap-3 h-full">
                    <Button variant="primary" onClick={() => handleAction(GameAction.BUY)} className="flex-1 flex-col gap-2 text-xl shadow-green-900/20 hover:translate-x-1">
                        <ArrowBigUp size={36} fill="currentColor" />
                        BUY
                    </Button>
                    <Button variant="neutral" onClick={() => handleAction(GameAction.SKIP)} className="h-20 flex-col gap-1 shadow-slate-900/20 hover:translate-x-1">
                        <Minus size={24} />
                        SKIP
                    </Button>
                    <Button variant="danger" onClick={() => handleAction(GameAction.SHORT)} className="flex-1 flex-col gap-2 text-xl shadow-red-900/20 hover:translate-x-1">
                        <ArrowBigDown size={36} fill="currentColor" />
                        SHORT
                    </Button>
                </div>
            ) : (
                 <div className="flex flex-col h-full bg-slate-800 rounded-3xl p-6 border border-slate-700 animate-in slide-in-from-right-8 duration-500 relative overflow-hidden">
                     {state.lastResult && (
                        <div className="flex flex-col h-full">
                            <div className="text-center mb-6 relative z-10">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Market Outcome</div>
                                <div className={`text-5xl font-black flex items-center justify-center gap-2 ${state.lastResult.outcome === MarketDirection.UP ? 'text-green-500' : 'text-red-500'}`}>
                                    {state.lastResult.outcome === MarketDirection.UP ? <ArrowBigUp size={48} fill="currentColor"/> : <ArrowBigDown size={48} fill="currentColor"/>}
                                    {state.lastResult.outcome}
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 custom-scrollbar relative z-10">
                                {state.lastResult.playerResults.map((res, idx) => {
                                    const pName = state.players.find(p => p.id === res.playerId)?.name;
                                    return (
                                        <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex justify-between items-center">
                                            <div>
                                                <div className="text-slate-400 text-[10px] font-bold uppercase">{pName}</div>
                                                <div className="font-bold text-white text-sm">{res.action}</div>
                                            </div>
                                            <div className="text-right">
                                                {res.profit > 0 ? (
                                                    <span className="text-lg font-bold text-green-400">+{res.profit}</span>
                                                ) : res.shieldUsed ? (
                                                    <span className="text-indigo-400 font-bold flex items-center gap-1 text-sm"><ShieldCheck size={14}/> Saved</span>
                                                ) : res.profit < 0 ? (
                                                    <span className="text-lg font-bold text-red-400">{res.profit}</span>
                                                ) : (
                                                     <span className="text-slate-500 font-bold">-</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <Button size="lg" variant="outline" onClick={nextRound} className="w-full mt-auto relative z-10">
                                {state.round >= state.maxRounds ? 'FINISH GAME' : 'NEXT ROUND'}
                            </Button>
                            
                            {/* Background Flash - Kept within overflow-hidden on right column, this one doesn't block tooltips */}
                            <div className={`absolute inset-0 opacity-10 ${state.lastResult.outcome === MarketDirection.UP ? 'bg-green-500' : 'bg-red-500'}`} />
                        </div>
                     )}
                 </div>
            )}
         </div>
      </div>
    );
  };

  // --- Main Layout Wrapper ---

  return (
    <div className="flex h-screen w-screen bg-slate-900 text-white overflow-hidden font-sans select-none" onClick={handleInteraction}>
      {showTutorial && <TutorialOverlay onClose={() => setShowTutorial(false)} />}
      
      {/* Sidebar Leaderboard (Desktop) */}
      <aside className="hidden xl:flex flex-col w-80 border-r border-slate-800 bg-slate-900/50 backdrop-blur-md p-4 z-20 shadow-xl">
         <Leaderboard matches={matchHistory} className="h-full" />
      </aside>

      {/* Mobile Leaderboard Overlay */}
      {showMobileLeaderboard && (
          <div className="fixed inset-0 z-50 bg-slate-900/95 flex flex-col p-6 xl:hidden animate-in fade-in duration-200">
              <div className="flex justify-end mb-4">
                   <Button variant="neutral" size="sm" onClick={() => setShowMobileLeaderboard(false)}>Close</Button>
              </div>
              <Leaderboard matches={matchHistory} className="flex-1" />
          </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        <div className="absolute inset-0 bg-slate-900/90 z-0 pointer-events-none" />
        
        {/* Top Header */}
        <header className="relative z-30 h-16 border-b border-slate-800 flex justify-between items-center px-6 bg-slate-900/80 backdrop-blur">
             <div className="flex items-center gap-4">
                <button onClick={() => setShowMobileLeaderboard(true)} className="xl:hidden text-slate-400 hover:text-white">
                    <Menu size={24} />
                </button>
                <h1 className="font-bold text-lg tracking-tight flex items-center gap-2 select-none cursor-pointer" onClick={() => setState({...state, status: 'START'})}>
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-black italic shadow-lg shadow-indigo-500/20">M</div>
                    <span className="hidden sm:inline">UP/DOWN MARKETS</span>
                </h1>
             </div>

             <div className="flex items-center gap-4">
                {/* Momentum Indicator */}
                <Tooltip 
                    position="bottom" 
                    content="Market Momentum accumulates based on actions. Green = Bullish, Red = Bearish."
                >
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-slate-700 text-xs font-bold cursor-help hover:bg-slate-700 transition-colors">
                        <Activity size={14} className={state.marketMomentum > 0 ? 'text-green-400' : state.marketMomentum < 0 ? 'text-red-400' : 'text-slate-400'}/>
                        <span className="text-slate-400 hidden sm:inline">TREND:</span>
                        <span className={state.marketMomentum > 0.05 ? 'text-green-400' : state.marketMomentum < -0.05 ? 'text-red-400' : 'text-white'}>
                            {state.marketMomentum > 0.05 ? 'BULLISH' : state.marketMomentum < -0.05 ? 'BEARISH' : 'FLAT'}
                        </span>
                    </div>
                </Tooltip>

                <div className="h-6 w-px bg-slate-700 mx-1" />
                
                {/* Audio Controls */}
                <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                    <button onClick={toggleMute} className="text-slate-400 hover:text-white transition-colors">
                        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.1" 
                        value={volume}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                        className="w-16 h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-indigo-400 [&::-webkit-slider-thumb]:rounded-full"
                    />
                </div>

                <div className="h-6 w-px bg-slate-700 mx-1" />

                <div className="flex items-center gap-2">
                    <button onClick={() => setShowTutorial(true)} className="text-slate-400 hover:text-white hover:bg-slate-800 p-2 rounded-lg transition-colors" title="How to Play">
                        <HelpCircle size={20} />
                    </button>
                    <button onClick={() => setState({...state, status: 'START'})} className="text-slate-400 hover:text-white hover:bg-slate-800 p-2 rounded-lg transition-colors" title="Restart">
                        <RotateCcw size={20} />
                    </button>
                </div>
             </div>
        </header>

        {/* Dynamic Content View */}
        <div className="flex-1 relative z-10 overflow-y-auto overflow-x-hidden lg:overflow-hidden flex flex-col">
            
            {state.status === 'START' && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
                    <div className="flex flex-col items-center text-center max-w-lg w-full">
                        <div className="mb-8 relative group">
                            <div className="absolute -inset-8 bg-indigo-500/20 blur-2xl rounded-full animate-pulse group-hover:bg-indigo-500/30 transition-all"></div>
                            <TrendingUp size={80} className="text-indigo-400 relative z-10 drop-shadow-2xl" />
                        </div>
                        <h1 className="text-6xl font-black text-white mb-2 tracking-tighter">
                            UP <span className="text-slate-600 text-4xl font-bold align-middle">or</span> DOWN
                        </h1>
                        <p className="text-indigo-400 font-bold tracking-[0.3em] mb-10 opacity-80">MARKETS</p>
                        
                        <div className="grid gap-4 w-full max-w-xs">
                            <Button size="lg" onClick={startModeSelect} className="w-full justify-between px-8 group">
                                START GAME <Play size={20} fill="currentColor" className="group-hover:translate-x-1 transition-transform"/>
                            </Button>
                            <Button size="md" variant="neutral" onClick={() => setShowTutorial(true)} className="w-full justify-between px-8 text-slate-400 hover:text-white">
                                HOW TO PLAY <HelpCircle size={18} />
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {state.status === 'MODE_SELECT' && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in slide-in-from-right-8 duration-300">
                    <h2 className="text-4xl font-black text-white mb-12">SELECT MODE</h2>
                    <div className="grid md:grid-cols-2 gap-6 w-full max-w-4xl px-4">
                        <button 
                            onClick={() => goToNameEntry(GameMode.SOLO)}
                            className="group bg-slate-800 hover:bg-indigo-900/20 border border-slate-700 hover:border-indigo-500 p-8 rounded-3xl transition-all text-left flex flex-col items-center text-center gap-6 hover:scale-[1.02]"
                        >
                            <div className="bg-slate-700 group-hover:bg-indigo-500/20 p-6 rounded-full text-slate-300 group-hover:text-indigo-400 transition-colors shadow-inner">
                                <User size={48} />
                            </div>
                            <div>
                                <div className="font-bold text-2xl text-white mb-2">Solo Trader</div>
                                <div className="text-slate-400">Classic mode. Build your fortune against the market odds.</div>
                            </div>
                        </button>

                        <button 
                            onClick={() => goToNameEntry(GameMode.PVP)}
                            className="group bg-slate-800 hover:bg-orange-900/20 border border-slate-700 hover:border-orange-500 p-8 rounded-3xl transition-all text-left flex flex-col items-center text-center gap-6 hover:scale-[1.02]"
                        >
                            <div className="bg-slate-700 group-hover:bg-orange-500/20 p-6 rounded-full text-slate-300 group-hover:text-orange-400 transition-colors shadow-inner">
                                <Swords size={48} />
                            </div>
                            <div>
                                <div className="font-bold text-2xl text-white mb-2">Trading Trials (PVP)</div>
                                <div className="text-slate-400">Local Multiplayer. Pass the device, use power-ups, and compete.</div>
                            </div>
                        </button>
                    </div>
                    <Button variant="neutral" className="mt-12" onClick={() => setState(prev => ({...prev, status: 'START'}))}>Back</Button>
                </div>
            )}

            {state.status === 'NAME_ENTRY' && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in zoom-in duration-300">
                    <div className="w-full max-w-md space-y-8 bg-slate-800/80 p-8 rounded-3xl border border-slate-700 shadow-2xl backdrop-blur">
                        <h2 className="text-3xl font-black text-center text-white mb-8">TRADER PROFILES</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-indigo-400 uppercase mb-2 ml-1">Player 1 Name</label>
                                <input 
                                    type="text" 
                                    value={p1Name}
                                    onChange={(e) => setP1Name(e.target.value)}
                                    maxLength={10}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-xl p-4 text-white focus:border-indigo-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/20"
                                    placeholder="Enter name..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-orange-400 uppercase mb-2 ml-1">Player 2 Name</label>
                                <input 
                                    type="text" 
                                    value={p2Name}
                                    onChange={(e) => setP2Name(e.target.value)}
                                    maxLength={10}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-xl p-4 text-white focus:border-orange-500 outline-none transition-all focus:ring-2 focus:ring-orange-500/20"
                                    placeholder="Enter name..."
                                />
                            </div>
                        </div>
                        <Button size="lg" onClick={() => startGame(GameMode.PVP, p1Name, p2Name)} className="w-full mt-4 text-lg">
                            ENTER MARKET <Swords size={20} />
                        </Button>
                    </div>
                     <Button variant="neutral" className="mt-8" onClick={() => setState(prev => ({...prev, status: 'MODE_SELECT'}))}>Back</Button>
                </div>
            )}

            {(state.status === 'PLAYING' || state.status === 'TURN_TRANSITION' || state.status === 'ROUND_RESULT') && (
                renderGameScreen()
            )}

            {state.status === 'GAME_OVER' && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in zoom-in duration-500">
                    <div className="w-full max-w-2xl bg-slate-800/90 backdrop-blur-md rounded-3xl p-8 border border-slate-700 shadow-2xl text-center">
                        <h2 className="text-4xl font-bold text-white mb-8">MARKET CLOSED</h2>
                        
                        {state.mode === GameMode.PVP ? (
                            <div className="space-y-8">
                                {(() => {
                                    const p1 = state.players[0];
                                    const p2 = state.players[1];
                                    const winner = p1.money > p2.money ? p1 : p2.money > p1.money ? p2 : null;
                                    return (
                                        <>
                                            <div className="relative py-8">
                                                {winner ? (
                                                    <>
                                                        <Trophy size={80} className="text-yellow-400 mx-auto mb-4 animate-bounce drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
                                                        <div className="text-slate-400 font-bold uppercase tracking-widest mb-2">Winner</div>
                                                        <div className="text-5xl font-black text-white mb-2">{winner.name}</div>
                                                        <div className="text-2xl text-yellow-400 font-bold">{winner.money} Coins</div>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="text-5xl font-black text-white mb-2">DRAW</div>
                                                        <div className="text-xl text-slate-400">Perfectly balanced.</div>
                                                    </>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                {state.players.map(p => (
                                                    <div key={p.id} className={`p-4 rounded-xl border ${p.id === winner?.id ? 'bg-slate-800 border-yellow-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                                                        <div className="text-slate-400 text-xs font-bold uppercase mb-1">{p.name}</div>
                                                        <div className="text-2xl font-bold text-white">{p.money}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-700">
                                    <span className="text-slate-400 uppercase text-xs font-bold tracking-wider">Final Balance</span>
                                    <div className={`text-6xl font-black mt-2 mb-1 ${state.players[0].money >= INITIAL_MONEY ? 'text-green-400' : 'text-red-400'}`}>
                                    {state.players[0].money}
                                    </div>
                                    <div className={`text-sm font-bold ${state.players[0].money >= INITIAL_MONEY ? 'text-green-600' : 'text-red-600'}`}>
                                    {state.players[0].money - INITIAL_MONEY >= 0 ? '+' : ''}{state.players[0].money - INITIAL_MONEY} Net Profit
                                    </div>
                                </div>
                                <div className="h-32 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={[{ name: 0, value: INITIAL_MONEY }, ...state.history.map((h, i) => ({ name: i + 1, value: h.playerResults[0].balanceAfter }))]} >
                                        <YAxis domain={['auto', 'auto']} hide />
                                        <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} dot={false} />
                                    </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        <Button size="lg" variant="primary" onClick={() => setState(prev => ({...prev, status: 'START'}))} className="w-full mt-8">
                            MAIN MENU <RotateCcw size={20} />
                        </Button>
                    </div>
                </div>
            )}

        </div>
      </main>
    </div>
  );
}
