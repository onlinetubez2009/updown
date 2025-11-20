
export enum StockType {
  STABLE = 'StableCo',
  RISK = 'RiskCorp',
  CHAOS = 'Chaos Ltd',
}

export enum GameAction {
  BUY = 'BUY',
  SHORT = 'SHORT',
  SKIP = 'SKIP',
}

export enum MarketDirection {
  UP = 'UP',
  DOWN = 'DOWN',
}

export enum SpecialEvent {
  BOOSTER = 'BOOSTER', // +20% UP prob
  PANIC = 'PANIC',     // +20% DOWN prob
  DOUBLE_PROFIT = 'DOUBLE PROFIT', // Gains x2
  FOG_OF_WAR = 'FOG OF WAR', // Hide probs
  NONE = 'NONE',
}

export enum GameMode {
  SOLO = 'SOLO',
  PVP = 'PVP', // Local Hotseat
}

export enum Volatility {
  LOW = 1,
  MEDIUM = 1.5,
  HIGH = 2.5,
}

export interface Stock {
  name: string;
  type: StockType;
  price: number;
  baseUpProb: number; // 0 to 1
  actualUpProb: number; // After events & drift
  volatility: Volatility;
}

export interface PlayerPowerUps {
  pump: number; // Adds +15% UP
  dump: number; // Adds +15% DOWN
  jam: number;  // Hides info for opponent
}

export interface PlayerState {
  id: number;
  name: string;
  money: number;
  streak: number;
  shield: boolean;
  lastAction: GameAction | null;
  lastProfit: number;
  powerUps: PlayerPowerUps;
  hasUsedPowerUp: boolean;
}

export interface RoundResult {
  roundNumber: number;
  stock: Stock;
  outcome: MarketDirection;
  event: SpecialEvent;
  momentumShift: number;
  playerResults: {
    playerId: number;
    action: GameAction;
    profit: number;
    balanceAfter: number;
    streak: number;
    shieldUsed: boolean;
  }[];
}

export interface MatchRecord {
  id: string;
  timestamp: number;
  p1Name: string;
  p1Score: number;
  p2Name: string;
  p2Score: number;
  winnerName: string | null;
}

export interface GameState {
  status: 'START' | 'MODE_SELECT' | 'NAME_ENTRY' | 'PLAYING' | 'TURN_TRANSITION' | 'ROUND_RESULT' | 'GAME_OVER';
  mode: GameMode;
  round: number;
  maxRounds: number;
  history: RoundResult[];
  currentStock: Stock | null;
  currentEvent: SpecialEvent;
  lastResult: RoundResult | null;
  marketMomentum: number; // -0.5 to 0.5, influences drift
  
  // Player management
  players: PlayerState[];
  activePlayerIndex: number; // 0 or 1
  roundStartPlayerIndex: number; // Alternates each round in PVP
}
