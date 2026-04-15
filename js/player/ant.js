/**
 * 蚂蚁类（逻辑与 ants 文件夹 ants.py 保持一致）
 */
import Sprite from '../base/sprite';
import { renderAntArt } from '../utils/art';

/** 获取蜜蜂所在格子 slot（需 grid） */
function getBeeSlot(bee, grid) {
  const left = grid.leftPad;
  const right = (typeof screenWidth !== 'undefined' ? screenWidth : 600) - (grid.rightPad || 0);
  const colW = (right - left) / grid.slots;
  return Math.max(0, Math.min(grid.slots - 1, Math.floor((bee.x + 16 - left) / colW)));
}

/** 获取蜜蜂所在隧道 tunnel */
function getBeeTunnel(bee, grid) {
  const playTopPad = grid.playTopPad || 0;
  const playH = (typeof screenHeight !== 'undefined' ? screenHeight : 400) - (grid.hudReserveH || 0);
  const lawnH = playH - playTopPad;
  const rowH = lawnH / grid.tunnels;
  return Math.max(0, Math.min(grid.tunnels - 1, Math.floor((bee.y + 16 - playTopPad) / rowH)));
}

/** 蜜蜂是否与蚂蚁同格（同隧道同 slot） */
function beeInSamePlace(bee, antPlace, grid) {
  return getBeeTunnel(bee, grid) === antPlace.tunnel && getBeeSlot(bee, grid) === antPlace.slot;
}

export default class Ant extends Sprite {
  constructor(img, x, y, color = '#32CD32') {
    super(img, x, y, 32, 32, color);
    this.kind = 'Ant';
    this.maxHealth = 2;
    this.health = 2;
    this.damage = 0;
    this.foodCost = 0;
    this.blocksPath = true;
    this.doubled = false;
    this.hitFlashMs = 0;
  }

  /**
   * 初始化蚂蚁
   */
  init(x, y) {
    this.x = x;
    this.y = y;
    this.maxHealth = 2;
    this.health = 2;
    this.doubled = false;
  }

  /**
   * 更新蚂蚁状态
   */
  update() {
    const dt = this._dtMs || 0;
    if (this.hitFlashMs > 0) this.hitFlashMs = Math.max(0, this.hitFlashMs - dt);
  }

  // 由 Main 注入，避免改动太多调用处
  _setDt(dtMs) {
    this._dtMs = dtMs || 0;
  }

  /**
   * 行动
   */
  action(gamestate, dtMs) {
    // 子类实现
  }

  /**
   * 减少生命值
   */
  reduceHealth(amount) {
    this.health -= amount;
    this.hitFlashMs = 120;
    return this.health <= 0;
  }

  /**
   * 增强伤害
   */
  double() {
    if (!this.doubled) {
      this.damage *= 2;
      this.doubled = true;
    }
  }

  renderShape(ctx) {
    renderAntArt(ctx, this);
  }
}

/**
 * 采集蚁
 */
export class HarvesterAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#98FB98');
    this.kind = 'Harvester';
    this.maxHealth = 2;
    this.health = 2;
    this.foodCost = 2;
    this._foodTimerMs = 0;
  }

  /**
   * 生产食物
   */
  action(gamestate, dtMs) {
    const interval = (gamestate.config && gamestate.config.harvesterFoodIntervalMs) || 6000;
    this._foodTimerMs += dtMs;
    while (this._foodTimerMs >= interval) {
      gamestate.food += 1;
      this._foodTimerMs -= interval;
      if (gamestate.animations && gamestate.animations.length < 30) {
        gamestate.animations.push({
          type: 'foodDrop',
          x: this.x + 20,
          y: this.y + 8,
          startMs: gamestate.elapsedMs,
          durationMs: 2200,
        });
      }
    }
  }
}

/**
 * 投掷蚁
 */
export class ThrowerAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#32CD32');
    this.kind = 'Thrower';
    this.maxHealth = 2;
    this.health = 2;
    this.damage = 1;
    this.foodCost = 3;
    this.lowerBound = 0;
    this.upperBound = Infinity;
    this.attackIntervalMs = 800;
    this._attackTimerMs = 0;
  }

  /**
   * 投掷攻击（发射子弹，由主循环更新和命中）
   */
  action(gamestate, dtMs) {
    this._attackTimerMs += dtMs;
    if (this._attackTimerMs < this.attackIntervalMs) return;
    const target = this.findTarget(gamestate.bees);
    if (target && gamestate.projectiles) {
      gamestate.projectiles.push({
        x: this.x + 16,
        y: this.y + 16,
        target,
        damage: this.damage,
        speed: 320,
        fromAnt: this
      });
      this._attackTimerMs = 0;
    }
  }

  /**
   * 寻找目标（与 ants.py 一致：同隧道、按格子距离）
   * ShortThrower: 0-3 格，LongThrower: 5+ 格，Thrower: 全部
   */
  findTarget(bees) {
    const grid = GameGlobal.databus?.grid;
    const place = this.place;
    if (!grid || !place) return undefined;
    const playTopPad = grid.playTopPad || 0;
    const playH = (typeof screenHeight !== 'undefined' ? screenHeight : 400) - (grid.hudReserveH || 0);
    const lawnH = playH - playTopPad;
    const rowH = lawnH / grid.tunnels;
    const left = grid.leftPad;
    const right = (typeof screenWidth !== 'undefined' ? screenWidth : 600) - (grid.rightPad || 0);
    const colW = (right - left) / grid.slots;

    const getBeeSlot = (b) => Math.floor((b.x + 16 - left) / colW);
    const getBeeTunnel = (b) => Math.max(0, Math.min(grid.tunnels - 1, Math.floor((b.y + 16 - playTopPad) / rowH)));

    const slotDist = (bee) => getBeeSlot(bee) - place.slot;
    const sameTunnel = (bee) => getBeeTunnel(bee) === place.tunnel;

    const inRange = bees.filter(bee => {
      if (bee.x <= this.x || !sameTunnel(bee)) return false;
      const dist = slotDist(bee);
      return this.lowerBound <= dist && dist <= this.upperBound;
    });
    if (inRange.length === 0) return undefined;
    inRange.sort((a, b) => slotDist(a) - slotDist(b));
    return inRange[0];
  }
}

/**
 * 短程投掷蚁
 */
export class ShortThrower extends ThrowerAnt {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'ShortThrower';
    this.color = '#90EE90';
    this.foodCost = 2;
    this.lowerBound = 0;
    this.upperBound = 3;
    this.attackIntervalMs = 700;
  }
}

/**
 * 长程投掷蚁
 */
export class LongThrower extends ThrowerAnt {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'LongThrower';
    this.color = '#00FF00';
    this.foodCost = 2;
    this.lowerBound = 5;
    this.upperBound = Infinity;
    this.attackIntervalMs = 900;
  }
}

/**
 * 火蚁
 */
export class FireAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#FF4500');
    this.kind = 'Fire';
    this.maxHealth = 3;
    this.health = 3;
    this.damage = 3;
    this.foodCost = 5;
  }

  /**
   * 减少生命值（与 ants.py 一致：受伤时先对同格蜜蜂造成等量伤害，死亡时对同格蜜蜂造成 damage）
   */
  reduceHealth(amount, gamestate) {
    const gs = gamestate || GameGlobal.databus;
    const grid = GameGlobal.databus?.grid;
    const place = this.place;
    if (grid && place && gs?.bees) {
      gs.bees.forEach(bee => {
        if (beeInSamePlace(bee, place, grid)) bee.reduceHealth(amount);
      });
    }
    const isDead = super.reduceHealth(amount);
    if (isDead && grid && place && gs?.bees) {
      gs.bees.forEach(bee => {
        if (beeInSamePlace(bee, place, grid)) bee.reduceHealth(this.damage);
      });
    }
    return isDead;
  }
}

/**
 * 墙蚁
 */
export class WallAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#A9A9A9');
    this.kind = 'Wall';
    this.maxHealth = 4;
    this.health = 4;
    this.foodCost = 4;
  }
}

/**
 * 饥饿蚁
 */
export class HungryAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#FFA07A');
    this.kind = 'Hungry';
    this.maxHealth = 2;
    this.health = 2;
    this.foodCost = 4;
    this.chewCooldownMs = 3000; // 与 ants.py chew_cooldown=3 回合对应
    this._cooldownMs = 0;
  }

  /**
   * 行动（与 ants.py 一致：只吃同格蜜蜂，冷却 3 回合）
   */
  action(gamestate, dtMs) {
    const grid = GameGlobal.databus?.grid;
    const place = this.place;
    if (!grid || !place) return;
    if (this._cooldownMs > 0) {
      this._cooldownMs = Math.max(0, this._cooldownMs - dtMs);
      return;
    }
    const samePlaceBees = gamestate.bees.filter(bee => beeInSamePlace(bee, place, grid));
    if (samePlaceBees.length > 0) {
      const target = samePlaceBees[Math.floor(Math.random() * samePlaceBees.length)];
      target.reduceHealth(target.health);
      this._cooldownMs = this.chewCooldownMs;
    }
  }
}

/**
 * 保镖蚁
 */
export class BodyguardAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#808080');
    this.kind = 'Bodyguard';
    this.maxHealth = 2;
    this.health = 2;
    this.foodCost = 4;
    this.containedAnt = null;
  }

  /**
   * 存储蚂蚁
   */
  storeAnt(ant) {
    this.containedAnt = ant;
  }

  /**
   * 行动（与 ants.py 一致：执行被保护蚂蚁的 action）
   */
  action(gamestate, dtMs) {
    if (this.containedAnt) {
      this.containedAnt.action(gamestate, dtMs);
    }
  }

  /**
   * 减少生命值
   */
  reduceHealth(amount) {
    const isDead = super.reduceHealth(amount);
    if (isDead && this.containedAnt) {
      // 保镖蚁死亡后，释放被保护的蚂蚁
      this.containedAnt.x = this.x;
      this.containedAnt.y = this.y;
    }
    return isDead;
  }
}

/**
 * 忍者蚁
 */
export class NinjaAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#000000');
    this.kind = 'Ninja';
    this.maxHealth = 2;
    this.health = 2;
    this.damage = 1;
    this.foodCost = 5;
    this.blocksPath = false;
  }

  /**
   * 行动（与 ants.py 一致：只伤害同格蜜蜂，不挡路）
   */
  action(gamestate) {
    const grid = GameGlobal.databus?.grid;
    const place = this.place;
    if (!grid || !place) return;
    gamestate.bees.forEach(bee => {
      if (beeInSamePlace(bee, place, grid)) bee.reduceHealth(this.damage);
    });
  }
}

/**
 * 激光蚁（与 ants.py 一致：同隧道路径上的蜜蜂/蚂蚁，伤害随距离和已射击数递减）
 */
export class LaserAnt extends Ant {
  constructor(img, x, y) {
    super(img, x, y, '#8A2BE2');
    this.kind = 'Laser';
    this.maxHealth = 2;
    this.health = 2;
    this.damage = 2;
    this.foodCost = 10;
    this.insectsShot = 0;
  }

  /**
   * 行动：同隧道、在蚂蚁前方的蜜蜂，伤害 = damage - 0.25*slotDist - 0.0625*insectsShot
   */
  action(gamestate) {
    const grid = GameGlobal.databus?.grid;
    const place = this.place;
    if (!grid || !place) return;
    const left = grid.leftPad;
    const right = (typeof screenWidth !== 'undefined' ? screenWidth : 600) - (grid.rightPad || 0);
    const colW = (right - left) / grid.slots;

    const targets = [];
    gamestate.bees.forEach(bee => {
      if (getBeeTunnel(bee, grid) !== place.tunnel || bee.x <= this.x) return;
      const slotDist = getBeeSlot(bee, grid) - place.slot;
      if (slotDist >= 0) targets.push({ bee, slotDist });
    });
    (gamestate.ants || []).forEach(ant => {
      if (!ant.place || ant === this) return;
      if (ant.place.tunnel !== place.tunnel || ant.x <= this.x) return;
      const slotDist = ant.place.slot - place.slot;
      if (slotDist >= 0) targets.push({ bee: ant, slotDist });
    });

    targets.forEach(({ bee, slotDist }) => {
      const dmg = Math.max(0, this.damage - 0.25 * slotDist - 0.0625 * this.insectsShot);
      bee.reduceHealth(dmg);
      if (dmg > 0) this.insectsShot += 1;
      if (bee.health <= 0 && bee.place) {
        bee.place.ant = null;
        gamestate.ants = (gamestate.ants || []).filter(a => a !== bee);
      }
    });
  }
}
