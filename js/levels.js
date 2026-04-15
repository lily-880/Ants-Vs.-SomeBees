/**
 * 关卡配置（参考 PVZ1）
 */
export const LEVELS = [
  {
    id: 1,
    ants: ['Harvester', 'Thrower'],
    bees: ['Bee'],
    waves: 5,
    reward: { type: 'ant', value: 'ShortThrower' },
    spawnIntervalMsStart: 16000,
    spawnIntervalMsMin: 8000,
    spawnIntervalDecayMs: 180000,
    maxBeesOnScreen: 3,
    beesPerWave: 2,
    waveRestMs: 8000,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 2,
    lateWaveRatio: 0.5,
  },
  {
    id: 2,
    ants: ['Harvester', 'Thrower', 'ShortThrower'],
    bees: ['Bee', 'Wasp'],
    waves: 6,
    reward: { type: 'ant', value: 'Wall' },
    spawnIntervalMsStart: 12000,
    spawnIntervalMsMin: 6000,
    spawnIntervalDecayMs: 150000,
    maxBeesOnScreen: 4,
    beesPerWave: 3,
    waveRestMs: 7000,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 2,
    lateWaveRatio: 0.5,
  },
  {
    id: 3,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'Wall'],
    bees: ['Bee', 'Wasp', 'ConeBee'],
    waves: 7,
    reward: { type: 'ant', value: 'LongThrower' },
    spawnIntervalMsStart: 10000,
    spawnIntervalMsMin: 5000,
    spawnIntervalDecayMs: 120000,
    maxBeesOnScreen: 5,
    beesPerWave: 4,
    waveRestMs: 6000,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 2,
    lateWaveRatio: 0.5,
  },
  {
    id: 4,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee'],
    waves: 8,
    reward: { type: 'ant', value: 'Fire' },
    spawnIntervalMsStart: 8500,
    spawnIntervalMsMin: 4500,
    spawnIntervalDecayMs: 100000,
    maxBeesOnScreen: 5,
    beesPerWave: 5,
    waveRestMs: 5500,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 2,
    lateWaveRatio: 0.5,
  },
  {
    id: 5,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee', 'FastBee'],
    waves: 9,
    reward: { type: 'ant', value: 'Hungry' },
    spawnIntervalMsStart: 7500,
    spawnIntervalMsMin: 4000,
    spawnIntervalDecayMs: 90000,
    maxBeesOnScreen: 6,
    beesPerWave: 6,
    waveRestMs: 5000,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 2,
    lateWaveRatio: 0.45,
  },
  {
    id: 6,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire', 'Hungry'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee', 'FastBee', 'ShieldBee'],
    waves: 10,
    reward: { type: 'ant', value: 'Bodyguard' },
    spawnIntervalMsStart: 6500,
    spawnIntervalMsMin: 3500,
    spawnIntervalDecayMs: 80000,
    maxBeesOnScreen: 6,
    beesPerWave: 7,
    waveRestMs: 4500,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 3,
    lateWaveRatio: 0.45,
  },
  {
    id: 7,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire', 'Hungry', 'Bodyguard'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee', 'FastBee', 'ShieldBee', 'ArmoredBee'],
    waves: 11,
    reward: { type: 'ant', value: 'Ninja' },
    spawnIntervalMsStart: 5500,
    spawnIntervalMsMin: 3200,
    spawnIntervalDecayMs: 70000,
    maxBeesOnScreen: 7,
    beesPerWave: 8,
    waveRestMs: 4000,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 3,
    lateWaveRatio: 0.45,
  },
  {
    id: 8,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire', 'Hungry', 'Bodyguard', 'Ninja'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee', 'FastBee', 'ShieldBee', 'ArmoredBee', 'Boss'],
    waves: 12,
    reward: { type: 'ant', value: 'Laser' },
    spawnIntervalMsStart: 4800,
    spawnIntervalMsMin: 2800,
    spawnIntervalDecayMs: 60000,
    maxBeesOnScreen: 7,
    beesPerWave: 9,
    waveRestMs: 3500,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 3,
    lateWaveRatio: 0.4,
  },
  {
    id: 9,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire', 'Hungry', 'Bodyguard', 'Ninja', 'Laser'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee', 'FastBee', 'ShieldBee', 'ArmoredBee', 'Boss'],
    waves: 15,
    reward: { type: 'food', value: 1 },
    spawnIntervalMsStart: 4200,
    spawnIntervalMsMin: 2500,
    spawnIntervalDecayMs: 55000,
    maxBeesOnScreen: 8,
    beesPerWave: 11,
    waveRestMs: 3000,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 3,
    lateWaveRatio: 0.4,
  },
  {
    id: 10,
    ants: ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire', 'Hungry', 'Bodyguard', 'Ninja', 'Laser'],
    bees: ['Bee', 'Wasp', 'ConeBee', 'BucketBee', 'FastBee', 'ShieldBee', 'ArmoredBee', 'Boss'],
    waves: 20,
    reward: { type: 'cooldown', value: 0.10 },
    spawnIntervalMsStart: 3800,
    spawnIntervalMsMin: 2200,
    spawnIntervalDecayMs: 50000,
    maxBeesOnScreen: 8,
    beesPerWave: 14,
    waveRestMs: 2500,
    spawnPerTickEarly: 1,
    spawnPerTickLate: 3,
    lateWaveRatio: 0.4,
  },
];

export function getLevel(id) {
  return LEVELS.find(l => l.id === id) || LEVELS[0];
}

function isDebugMode() {
  return typeof GameGlobal !== 'undefined' && GameGlobal.debugMode === true;
}

export function getUnlockedLevels() {
  if (isDebugMode()) {
    return LEVELS.map(l => l.id);
  }
  try {
    const arr = wx.getStorageSync('unlockedLevels');
    return Array.isArray(arr) ? arr : [1];
  } catch (e) {
    return [1];
  }
}

export function unlockLevel(id) {
  if (isDebugMode()) return;
  const arr = getUnlockedLevels();
  if (!arr.includes(id)) {
    arr.push(id);
    arr.sort((a, b) => a - b);
    wx.setStorageSync('unlockedLevels', arr);
  }
}

const ALL_ANTS = ['Harvester', 'Thrower', 'ShortThrower', 'LongThrower', 'Wall', 'Fire', 'Hungry', 'Bodyguard', 'Ninja', 'Laser'];

export function getUnlockedAnts() {
  if (isDebugMode()) {
    return ALL_ANTS;
  }
  try {
    const arr = wx.getStorageSync('unlockedAnts');
    return Array.isArray(arr) ? arr : ['Harvester', 'Thrower'];
  } catch (e) {
    return ['Harvester', 'Thrower'];
  }
}

export function unlockAnt(type) {
  if (isDebugMode()) return;
  const arr = getUnlockedAnts();
  if (!arr.includes(type)) {
    arr.push(type);
    wx.setStorageSync('unlockedAnts', arr);
  }
}

export function getPlayerBonus() {
  if (isDebugMode()) {
    return { foodBonus: 0, cooldownMultiplier: 1 };
  }
  try {
    const obj = wx.getStorageSync('playerBonus') || {};
    return {
      foodBonus: obj.foodBonus || 0,
      cooldownMultiplier: obj.cooldownMultiplier || 1,
    };
  } catch (e) {
    return { foodBonus: 0, cooldownMultiplier: 1 };
  }
}

export function applyReward(reward) {
  if (isDebugMode()) return;
  const bonus = getPlayerBonus();
  if (reward.type === 'ant') {
    unlockAnt(reward.value);
  } else if (reward.type === 'food') {
    bonus.foodBonus = (bonus.foodBonus || 0) + reward.value;
  } else if (reward.type === 'cooldown') {
    bonus.cooldownMultiplier = Math.max(0.5, (bonus.cooldownMultiplier || 1) - reward.value);
  }
  try {
    wx.setStorageSync('playerBonus', bonus);
  } catch (e) {}
}
