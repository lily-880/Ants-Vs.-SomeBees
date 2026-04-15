/**
 * 蜜蜂类
 */
import Sprite from '../base/sprite';
import { renderBeeArt } from '../utils/art';

export default class Bee extends Sprite {
  constructor(img, x, y) {
    super(img, x, y, 32, 32, '#FF6347');
    this.kind = 'Bee';
    this.maxHealth = 3;
    this.health = 3;
    this.damage = 1;
    // 速度单位：px/s（主循环会传入 dtMs）
    this.speedPxPerSec = 80;
    // 蜜蜂从右侧出现，向左推进
    this.direction = -1; // 1: 向右，-1: 向左
    this.scaredMs = 0;
    this.slowMs = 0;
    this.hitFlashMs = 0;
    this._attackCooldownMs = 0;
    this.attackIntervalMs = 1100;
  }

  /**
   * 初始化蜜蜂
   */
  init(x, y) {
    this.x = x;
    this.y = y;
    this.maxHealth = 3;
    this.health = 3;
    this.direction = -1;
    this.scaredMs = 0;
    this.slowMs = 0;
    this.hitFlashMs = 0;
    this._attackCooldownMs = 0;
  }

  /**
   * 更新蜜蜂状态
   */
  update(dtMs) {
    this.prevX = this.x;
    this.prevY = this.y;
    if (this.hitFlashMs > 0) this.hitFlashMs = Math.max(0, this.hitFlashMs - dtMs);
    if (this._attackCooldownMs > 0) this._attackCooldownMs = Math.max(0, this._attackCooldownMs - dtMs);
    if (this.spawnFadeMs > 0) this.spawnFadeMs = Math.max(0, this.spawnFadeMs - dtMs);

    const dt = dtMs / 1000;
    let speed = this.speedPxPerSec;
    if (this.slowMs > 0) {
      this.slowMs = Math.max(0, this.slowMs - dtMs);
      speed *= 0.5;
    }

    if (this.scaredMs > 0) {
      // 恐吓：尝试往右（远离基地）后退
      this.scaredMs = Math.max(0, this.scaredMs - dtMs);
      this.x += speed * dt;
    } else {
      this.x += speed * dt * this.direction;
    }

    // 边界检查
    if (this.x < 0) {
      this.x = 0;
      this.direction = 1;
    }
  }

  /**
   * 攻击蚂蚁
   */
  attack(ant) {
    if (this._attackCooldownMs > 0) return false;
    ant.reduceHealth(this.damage);
    this._attackCooldownMs = this.attackIntervalMs;
    return true;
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
   * 恐吓效果
   */
  scare(length) {
    // length 视作“秒”
    this.scaredMs = Math.max(this.scaredMs, length * 1000);
  }

  /**
   * 减速效果
   */
  slow(length) {
    // length 视作“秒”
    this.slowMs = Math.max(this.slowMs, length * 1000);
  }

  renderShape(ctx) {
    renderBeeArt(ctx, this);
  }
}

/**
 * 黄蜂类
 */
export class Wasp extends Bee {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'Wasp';
    this.color = '#FFA500';
    this.maxHealth = 4;
    this.health = 4;
    this.damage = 1;
    this.speedPxPerSec = 110;
  }
}

/**
 * 蜂王类
 */
export class Boss extends Wasp {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'Boss';
    this.color = '#800080';
    this.maxHealth = 10;
    this.health = 10;
    this.damage = 2;
    this.speedPxPerSec = 55;
    this.damageCap = 8;
  }

  /**
   * 减少生命值（有伤害上限）
   */
  reduceHealth(amount) {
    const actualDamage = Math.min(amount, this.damageCap);
    return super.reduceHealth(actualDamage);
  }
}

/**
 * 锥帽蜂（2.5x 血量，对应路障僵尸）
 */
export class ConeBee extends Bee {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'ConeBee';
    this.color = '#F59E0B';
    this.maxHealth = 8;
    this.health = 8;
    this.damage = 1;
  }
}

/**
 * 铁桶蜂（5x 血量、慢速，对应铁桶僵尸）
 */
export class BucketBee extends Bee {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'BucketBee';
    this.color = '#6B7280';
    this.maxHealth = 15;
    this.health = 15;
    this.damage = 1;
    this.speedPxPerSec = 35;
  }
}

/**
 * 疾速蜂（1.5x 移速、1 血，对应撑杆僵尸）
 */
export class FastBee extends Bee {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'FastBee';
    this.color = '#10B981';
    this.maxHealth = 1;
    this.health = 1;
    this.damage = 1;
    this.speedPxPerSec = 95;
  }
}

/**
 * 盾蜂（先破盾再伤血，盾 2 血，对应报纸僵尸）
 */
export class ShieldBee extends Bee {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'ShieldBee';
    this.color = '#E5E7EB';
    this.maxHealth = 3;
    this.health = 3;
    this.shield = 2;
    this.damage = 1;
  }

  reduceHealth(amount) {
    if (this.shield > 0) {
      const dmgToShield = Math.min(amount, this.shield);
      this.shield -= dmgToShield;
      if (amount > dmgToShield) {
        return super.reduceHealth(amount - dmgToShield);
      }
      this.hitFlashMs = 120;
      return this.health <= 0;
    }
    return super.reduceHealth(amount);
  }
}

/**
 * 装甲蜂（单次受伤上限 2，对应橄榄球僵尸）
 */
export class ArmoredBee extends Bee {
  constructor(img, x, y) {
    super(img, x, y);
    this.kind = 'ArmoredBee';
    this.color = '#4B5563';
    this.maxHealth = 8;
    this.health = 8;
    this.damage = 1;
    this.damageCap = 2;
  }

  reduceHealth(amount) {
    const actualDamage = Math.min(amount, this.damageCap);
    return super.reduceHealth(actualDamage);
  }
}
