
import { StockType, PlayerPowerUps } from './types';

export const INITIAL_MONEY = 100;
export const MAX_ROUNDS = 10;
export const WIN_AMOUNT = 10;
export const LOSS_AMOUNT = 10;
export const STREAK_THRESHOLD = 3;
export const STREAK_BONUS = 50;

export const MOMENTUM_DECAY = 0.5; // Momentum reduces by half each round
export const MOMENTUM_CAP = 0.25; // Max +/- 25% shift from momentum

export const INITIAL_POWERUPS: PlayerPowerUps = {
  pump: 1,
  dump: 1,
  jam: 1,
};

export const STOCK_CONFIG = {
  [StockType.STABLE]: { min: 0.60, max: 0.80, label: 'Safe' },
  [StockType.RISK]: { min: 0.40, max: 0.60, label: 'Medium' },
  [StockType.CHAOS]: { min: 0.20, max: 0.40, label: 'Wild' },
};

export const STOCK_NAMES = [
  'Alpha', 'Beta', 'Gamma', 'Delta', 'Omega', 
  'Apex', 'Zenith', 'Nova', 'Pulsar', 'Quasar',
  'Vortex', 'Flux', 'Momentum', 'Velocity', 'Vector',
  'Cipher', 'Echo', 'Neon', 'Cyber', 'Quantum'
];

export const getRandomStockName = () => STOCK_NAMES[Math.floor(Math.random() * STOCK_NAMES.length)];
