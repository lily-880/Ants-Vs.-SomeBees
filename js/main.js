/**
 * 游戏主文件
 */
import './render'; // 初始化Canvas
import DataBus from './databus';
import BackGround from './runtime/background';
import GameInfo from './runtime/gameinfo';
import Music from './runtime/music';
import { getLevel, getPlayerBonus, applyReward, unlockLevel } from './levels';
import LevelSelect from './runtime/levelselect.js';
import Bee, { Wasp, Boss, ConeBee, BucketBee, FastBee, ShieldBee, ArmoredBee } from './npc/bee';
import Ant, { HarvesterAnt, ThrowerAnt, ShortThrower, LongThrower, FireAnt, WallAnt, HungryAnt, BodyguardAnt, NinjaAnt, LaserAnt } from './player/ant';
import { Theme, clamp, drawPanel, drawText, drawPill, roundRectPath } from './utils/ui';
import { renderAntIcon } from './utils/art';

const ctx = canvas.getContext('2d');

// 全局数据管理
GameGlobal.databus = new DataBus();
// 全局音乐管理
GameGlobal.musicManager = new Music();

/**
 * 游戏主类
 */
export default class Main {
  constructor() {
    this.aniId = 0;
    this.lastTs = 0;
    this.spawnTimerMs = 0;
    this.grid = {
      tunnels: 5,
      slots: 9,
      hudReserveH: 0,   // 无底部栏，卡槽在左侧
      playTopPad: 48,   // 草坪顶部留白（避开暂停键与格子重合）
      leftPanelW: 168,  // 左侧面板宽度（分数+卡槽）
      leftPad: 180,     // 格子左边界（避开左侧面板）
      rightPad: 28
    };
    this.bg = null;
    this.gameInfo = new GameInfo();
    this.antTypes = {
      Harvester: HarvesterAnt,
      Thrower: ThrowerAnt,
      ShortThrower: ShortThrower,
      LongThrower: LongThrower,
      Fire: FireAnt,
      Wall: WallAnt,
      Hungry: HungryAnt,
      Bodyguard: BodyguardAnt,
      Ninja: NinjaAnt,
      Laser: LaserAnt
    };
    this.selectedAntType = 'Harvester';
    this.antImages = {};
    this.beeImages = {};
    this.antMeta = {};

    this.currentLevelId = 1;
    this.inLevelSelect = false;
    if (typeof GameGlobal !== 'undefined') GameGlobal.debugMode = GameGlobal.debugMode || false;
    this.beeClasses = { Bee, Wasp, Boss, ConeBee, BucketBee, FastBee, ShieldBee, ArmoredBee };

    this.loadResources().then(() => {
      this.init();
      this.levelSelect = new LevelSelect(this);
      GameGlobal.levelSelect = this.levelSelect;
      this.levelSelect.show();
    });

    this.gameInfo.on('restart', () => this.start(this.currentLevelId));
    this.gameInfo.on('nextLevel', () => this.start(this.currentLevelId + 1));
    this.gameInfo.on('levelSelect', () => { if (GameGlobal.levelSelect) GameGlobal.levelSelect.show(); });

    // 监听触摸事件
    this.bindTouchEvent();
  }

  /**
   * 加载游戏资源
   */
  async loadResources() {
    // 加载背景图片
    this.bgImage = await this.loadImage('images/bg.jpg');
    this.bg = new BackGround(this.bgImage);

    // 加载蚂蚁图片
    for (const type of Object.keys(this.antTypes)) {
      this.antImages[type] = await this.loadImage(`images/ant_${type.toLowerCase()}.png`);
    }

    // 加载蜜蜂图片
    this.beeImages.bee = await this.loadImage('images/bee.png');
    this.beeImages.wasp = await this.loadImage('images/wasp.png');
    this.beeImages.boss = await this.loadImage('images/boss.png');
    this.beeImages.cone = this.beeImages.bee;
    this.beeImages.bucket = this.beeImages.bee;
    this.beeImages.fast = this.beeImages.bee;
    this.beeImages.shield = this.beeImages.bee;
    this.beeImages.armored = this.beeImages.bee;
  }

  /**
   * 加载图片
   */
  loadImage(src) {
    return new Promise((resolve) => {
      // 直接返回一个空对象，避免触发图片加载错误
      // 游戏会使用颜色绘制来代替图片
      resolve({ src: '' });
    });
  }

  /**
   * 初始化游戏
   */
  init() {
    this.createTunnels();
    this.precomputeAntMeta();
  }

  /**
   * 创建隧道
   */
  createTunnels() {
    GameGlobal.databus.grid = this.grid;
    const tunnelCount = this.grid.tunnels;
    const slots = this.grid.slots;
    const playTopPad = this.grid.playTopPad || 0;

    const playH = screenHeight - this.grid.hudReserveH;
    const lawnH = playH - playTopPad;
    const rowH = lawnH / tunnelCount;
    const left = this.grid.leftPad;
    const right = screenWidth - this.grid.rightPad;
    const colW = (right - left) / slots;

    GameGlobal.databus.places = [];
    for (let t = 0; t < tunnelCount; t++) {
      for (let s = 0; s < slots; s++) {
        const cx = left + s * colW + colW / 2 - 16;
        const cy = playTopPad + t * rowH + rowH / 2 - 16;
        GameGlobal.databus.places.push({
          tunnel: t,
          slot: s,
          x: cx,
          y: cy,
          ant: null
        });
      }
    }
  }

  /**
   * 开始或重启游戏
   */
  start(levelId = 1) {
    this.currentLevelId = levelId;
    const levelConfig = getLevel(levelId);
    const bonus = getPlayerBonus();
    GameGlobal.databus.reset(levelConfig);
    GameGlobal.databus.food = 2 + (bonus.foodBonus || 0);
    GameGlobal.databus.config = {
      ...GameGlobal.databus.config,
      spawnIntervalMsStart: levelConfig.spawnIntervalMsStart,
      spawnIntervalMsMin: levelConfig.spawnIntervalMsMin,
      spawnIntervalDecayMs: levelConfig.spawnIntervalDecayMs,
      maxBeesOnScreen: levelConfig.maxBeesOnScreen,
      beeSpeedPxPerSec: 52,
      waspSpeedPxPerSec: 70,
      bossSpeedPxPerSec: 38,
      harvesterFoodIntervalMs: 4500,
    };
    this.createTunnels();
    this.precomputeAntMeta();
    this.lastTs = 0;
    this.spawnTimerMs = 0;
    GameGlobal.databus.waveRestUntilMs = levelConfig.waveRestMs || 4000;
    GameGlobal.databus.waveStartMs = 0;
    GameGlobal.databus.wavePromptUntilMs = 3000;
    cancelAnimationFrame(this.aniId);
    this.aniId = requestAnimationFrame(this.loop.bind(this));
    GameGlobal.musicManager.playBgm();
  }

  precomputeAntMeta() {
    const COOLDOWN_MS = {
      Harvester: 7500, Thrower: 7500, ShortThrower: 7500,
      LongThrower: 15000, Ninja: 15000,
      Wall: 30000, Bodyguard: 30000, Fire: 30000,
      Hungry: 50000, Laser: 50000,
    };
    this.antMeta = {};
    for (const type of Object.keys(this.antTypes)) {
      try {
        const AntClass = this.antTypes[type];
        const ant = new AntClass(null, 0, 0);
        let cd = COOLDOWN_MS[type] || 7500;
        const bonus = getPlayerBonus();
        cd = Math.floor(cd * bonus.cooldownMultiplier);
        this.antMeta[type] = {
          foodCost: ant.foodCost || AntClass.foodCost || 0,
          color: ant.color || '#ffffff',
          cooldownMs: cd,
        };
      } catch (e) {
        this.antMeta[type] = { foodCost: 0, color: '#ffffff', cooldownMs: 7500 };
      }
    }
  }

  /**
   * 生成蜜蜂（按关卡蜜蜂池、波次逻辑）
   */
  beeGenerate() {
    const db = GameGlobal.databus;
    if (db.places.length === 0) return;

    const level = db.levelConfig || {};
    const t = db.elapsedMs;
    const waveRest = db.waveRestUntilMs || 0;

    if (t < waveRest) return;

    if (db.currentWave > db.wavesToWin) return;

    if (db.beesSpawnedThisWave >= db.beesPerWave && db.bees.length === 0) {
      db.currentWave++;
      db.beesSpawnedThisWave = 0;
      db.waveRestUntilMs = t + (level.waveRestMs || 4000);
      db.waveStartMs = t;
      db.wavePromptUntilMs = t + 2500;
      if (db.currentWave > db.wavesToWin) {
        db.isVictory = true;
        db.isGameOver = true;
        const reward = level.reward;
        if (reward) applyReward(reward);
        unlockLevel(level.id);
        unlockLevel(level.id + 1);
        GameGlobal.musicManager.playVictory();
      }
      return;
    }

    if (db.beesSpawnedThisWave >= db.beesPerWave) return;

    const cfg = db.config || {};
    const startInt = cfg.spawnIntervalMsStart || 2400;
    const minInt = cfg.spawnIntervalMsMin || 1200;
    const decayMs = cfg.spawnIntervalDecayMs || 60000;
    const p = clamp(t / decayMs, 0, 1);
    const intervalMs = startInt + (minInt - startInt) * p;

    if (db.bees.length >= (cfg.maxBeesOnScreen || 12)) {
      this.spawnTimerMs = 0;
      return;
    }

    const lateRatio = level.lateWaveRatio ?? 0.5;
    const isLate = db.wavesToWin > 0 && db.currentWave / db.wavesToWin >= lateRatio;
    const spawnPerTick = isLate ? (level.spawnPerTickLate ?? 2) : (level.spawnPerTickEarly ?? 1);

    while (this.spawnTimerMs >= intervalMs) {
      this.spawnTimerMs -= intervalMs;
      if (db.bees.length >= (cfg.maxBeesOnScreen || 12)) {
        this.spawnTimerMs = 0;
        return;
      }
      if (db.beesSpawnedThisWave >= db.beesPerWave) return;

      const tunnels = [];
      for (let i = 0; i < this.grid.tunnels; i++) tunnels.push(i);
      for (let i = tunnels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tunnels[i], tunnels[j]] = [tunnels[j], tunnels[i]];
      }
      const toSpawn = Math.min(spawnPerTick, tunnels.length);

      for (let s = 0; s < toSpawn; s++) {
        if (db.beesSpawnedThisWave >= db.beesPerWave) break;
        if (db.bees.length >= (cfg.maxBeesOnScreen || 12)) break;

        const tunnel = tunnels[s];
        const place = db.places.find(p => p.tunnel === tunnel && p.slot === 0);
        if (!place) continue;

        const beePool = level.bees || ['Bee'];
        const kind = beePool[Math.floor(Math.random() * beePool.length)];
        const BeeClass = this.beeClasses[kind] || Bee;
        const imgKey = { Bee: 'bee', Wasp: 'wasp', Boss: 'boss', ConeBee: 'cone', BucketBee: 'bucket', FastBee: 'fast', ShieldBee: 'shield', ArmoredBee: 'armored' }[kind] || 'bee';
        const img = this.beeImages[imgKey] || this.beeImages.bee;
        const bee = new BeeClass(img, screenWidth - 32, place.y);
        bee.spawnFadeMs = 220;

        const speedMap = {
          Bee: cfg.beeSpeedPxPerSec || 52,
          Wasp: cfg.waspSpeedPxPerSec || 70,
          Boss: cfg.bossSpeedPxPerSec || 38,
          ConeBee: 50,
          BucketBee: 32,
          FastBee: 95,
          ShieldBee: 52,
          ArmoredBee: 58,
        };
        bee.speedPxPerSec = speedMap[bee.kind] || 52;

        if (bee.kind === 'Boss') {
          db.shakeMs = Math.max(db.shakeMs || 0, 120);
          db.shakeAmp = Math.max(db.shakeAmp || 0, 4);
        }

        db.bees.push(bee);
        db.beesSpawnedThisWave++;
        db.hasSpawnedBeesOnce = true;
      }
    }
  }

  /**
   * 部署蚂蚁
   */
  deployAnt(x, y) {
    const playH = screenHeight - this.grid.hudReserveH;
    const playTopPad = this.grid.playTopPad || 0;
    const lawnH = playH - playTopPad;
    const rowH = lawnH / this.grid.tunnels;
    if (y < playTopPad || y > playH) {
      GameGlobal.databus.showToast('请点击隧道网格区域');
      return;
    }

    const tunnel = Math.min(this.grid.tunnels - 1, Math.max(0, Math.floor((y - playTopPad) / rowH)));
    const left = this.grid.leftPad;
    const right = screenWidth - this.grid.rightPad;
    if (x < left || x > right) {
      GameGlobal.databus.showToast('请点击网格内部');
      return;
    }

    const colW = (right - left) / this.grid.slots;
    const slot = Math.floor((x - left) / colW);
    const place = GameGlobal.databus.places.find(p => p.tunnel === tunnel && p.slot === slot);

    // 检查位置是否有效
    if (!place) {
      GameGlobal.databus.showToast('位置无效');
      return;
    }

    // 检查是否已经有蚂蚁
    if (place.ant) {
      GameGlobal.databus.showToast('这里已经有蚂蚁了');
      return;
    }

    const levelAnts = GameGlobal.databus.levelConfig?.ants || Object.keys(this.antTypes);
    if (!levelAnts.includes(this.selectedAntType)) {
      GameGlobal.databus.showToast('本关未解锁该蚂蚁');
      return;
    }

    const meta = this.antMeta[this.selectedAntType];
    const cooldownRemain = GameGlobal.databus.antCooldowns[this.selectedAntType] || 0;
    if (cooldownRemain > 0) {
      GameGlobal.databus.showToast('冷却中');
      return;
    }

    const AntClass = this.antTypes[this.selectedAntType];
    const ant = new AntClass(this.antImages[this.selectedAntType], place.x, place.y);

    if (ant.foodCost > GameGlobal.databus.food) {
      GameGlobal.databus.showToast('食物不足');
      return;
    }

    ant.place = place;
    place.ant = ant;
    GameGlobal.databus.ants.push(ant);
    GameGlobal.databus.food -= ant.foodCost;
    GameGlobal.databus.antCooldowns[this.selectedAntType] = meta.cooldownMs || 7500;
    GameGlobal.musicManager.playSound('attack');
  }

  /**
   * 蚂蚁行动
   */
  antsTakeActions() {
    GameGlobal.databus.ants.forEach(ant => {
      if (typeof ant._setDt === 'function') ant._setDt(this.dtMs);
      ant.update();
      ant.action(GameGlobal.databus, this.dtMs);
    });
  }

  /**
   * 更新投掷物（移动、命中判定）
   */
  projectilesUpdate() {
    const dt = this.dtMs / 1000;
    const db = GameGlobal.databus;
    db.projectiles = db.projectiles.filter(p => {
      if (!db.bees.includes(p.target)) return false;
      const dx = p.target.x + 16 - p.x;
      const dy = p.target.y + 16 - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 28) {
        p.target.reduceHealth(p.damage);
        return false;
      }
      const move = Math.min(p.speed * dt, dist - 28);
      p.x += (dx / dist) * move;
      p.y += (dy / dist) * move;
      return true;
    });
  }

  /**
   * 蜜蜂行动
   */
  beesTakeActions() {
    GameGlobal.databus.bees.forEach(bee => {
      bee.update(this.dtMs);

      // 蜜蜂飞过最左格子即判负（不等飞到屏幕边缘）
      const leftEdge = this.grid.leftPad;
      if (bee.x <= leftEdge) {
        GameGlobal.databus.gameOver();
        return;
      }

      // 检查是否与蚂蚁碰撞
      GameGlobal.databus.ants.forEach(ant => {
        if (bee.isCollideWith(ant)) {
          const didAttack = bee.attack(ant);
          if (ant.blocksPath) {
            // 阻挡：回退到移动前的位置，避免穿模
            if (typeof bee.prevX === 'number') bee.x = bee.prevX;
          }
          if (ant.health <= 0) {
            // 蚂蚁死亡
            const place = GameGlobal.databus.places.find(p => p.ant === ant);
            if (place) {
              place.ant = null;
            }
            GameGlobal.databus.ants = GameGlobal.databus.ants.filter(a => a !== ant);
            if (didAttack) GameGlobal.musicManager.playDeath();
          }
        }
      });
    });

    // 移除死亡的蜜蜂
    GameGlobal.databus.bees = GameGlobal.databus.bees.filter(bee => {
      if (bee.health <= 0) {
        if (bee.kind === 'Boss') {
          GameGlobal.databus.shakeMs = Math.max(GameGlobal.databus.shakeMs || 0, 100);
          GameGlobal.databus.shakeAmp = Math.max(GameGlobal.databus.shakeAmp || 0, 5);
        }
        GameGlobal.databus.score += 1;
        GameGlobal.musicManager.playAttack();
        return false;
      }
      return true;
    });
    // 不再在清空蜜蜂时结束游戏，改为无尽模式（仅蜜蜂到达基地时失败）
  }

  /**
   * 渲染游戏
   */
  render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 屏幕震动（轻量打击感）
    if (GameGlobal.databus.shakeMs > 0) {
      GameGlobal.databus.shakeMs = Math.max(0, GameGlobal.databus.shakeMs - this.dtMs);
    } else {
      GameGlobal.databus.shakeAmp = 0;
    }
    const amp = GameGlobal.databus.shakeAmp || 0;
    const ox = amp ? (Math.random() * 2 - 1) * amp : 0;
    const oy = amp ? (Math.random() * 2 - 1) * amp : 0;
    ctx.save();
    ctx.translate(ox, oy);

    // 绘制背景
    this.bg.render(ctx);

    // 绘制隧道
    this.renderTunnels(ctx);

    // 绘制蚂蚁
    GameGlobal.databus.ants.forEach(ant => {
      ant.render(ctx);
      // 绘制蚂蚁生命值
      this.renderHealth(ctx, ant);
    });

    // 绘制蜜蜂
    GameGlobal.databus.bees.forEach(bee => {
      bee.render(ctx);
      // 绘制蜜蜂生命值
      this.renderHealth(ctx, bee);
    });

    // 绘制投掷物
    this.renderProjectiles(ctx);

    // 绘制食物掉落效果
    this.renderFoodDrops(ctx);

    // 绘制游戏信息
    this.gameInfo.update();
    this.gameInfo.render(ctx);

    // 绘制蚂蚁选择界面
    this.renderAntSelection(ctx);

    ctx.restore();
  }

  /**
   * 绘制搬运工产粮时的食物掉落效果（轻量、自动消失）
   */
  renderFoodDrops(ctx) {
    const db = GameGlobal.databus;
    const t = db.elapsedMs;
    const maxDrops = 24;
    let count = 0;
    for (const a of db.animations) {
      if (a.type !== 'foodDrop' || count >= maxDrops) continue;
      count++;
      const elapsed = t - a.startMs;
      if (elapsed >= a.durationMs) continue;
      const progress = elapsed / a.durationMs;
      const alpha = (1 - progress * progress) * 0.8;
      const dy = progress * 14;
      const sway = Math.sin(progress * Math.PI * 2) * 3;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(a.x + sway, a.y + dy);
      const grad = ctx.createRadialGradient(-2, -2, 0, 0, 0, 8);
      grad.addColorStop(0, 'rgba(254,240,138,0.95)');
      grad.addColorStop(0.6, 'rgba(250,204,21,0.9)');
      grad.addColorStop(1, 'rgba(180,140,0,0.6)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(161,98,7,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * 绘制投掷物（叶片形状 + 光晕）
   */
  renderProjectiles(ctx) {
    GameGlobal.databus.projectiles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = 'rgba(134, 239, 172, 0.8)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.95)';
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(10, -6, 0, -8);
      ctx.quadraticCurveTo(-10, -6, -6, 0);
      ctx.quadraticCurveTo(-4, 4, 0, 6);
      ctx.quadraticCurveTo(4, 4, 6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  /**
   * 绘制隧道
   */
  renderTunnels(ctx) {
    const tunnelCount = this.grid.tunnels;
    const slots = this.grid.slots;
    const playTopPad = this.grid.playTopPad || 0;
    const playH = screenHeight - this.grid.hudReserveH;
    const lawnH = playH - playTopPad;
    const rowH = lawnH / tunnelCount;
    const left = this.grid.leftPad;
    const right = screenWidth - this.grid.rightPad;
    const colW = (right - left) / slots;

    // 每个格子独立渐变（中心略亮、边缘略暗）
    for (let t = 0; t < tunnelCount; t++) {
      for (let s = 0; s < slots; s++) {
        const cx = left + s * colW + colW / 2;
        const cy = playTopPad + t * rowH + rowH / 2;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, colW * 0.8);
        grad.addColorStop(0, 'rgba(74, 222, 128, 0.32)');
        grad.addColorStop(0.5, 'rgba(34, 197, 94, 0.24)');
        grad.addColorStop(1, 'rgba(22, 163, 74, 0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(left + s * colW, playTopPad + t * rowH, colW, rowH);
      }
    }

    // 草地纹理：短斜线模拟草叶
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.12)';
    ctx.lineWidth = 1;
    for (let t = 0; t < tunnelCount; t++) {
      for (let s = 0; s < slots; s++) {
        const cx = left + s * colW;
        const cy = playTopPad + t * rowH;
        for (let g = 0; g < 12; g++) {
          const gx = cx + (g % 4) * (colW / 4) + colW / 8;
          const gy = cy + Math.floor(g / 4) * (rowH / 3) + rowH / 6;
          const len = 6 + (g % 3) * 2;
          const angle = -0.4 + (g % 5) * 0.15;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + Math.cos(angle) * len, gy + Math.sin(angle) * len);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 格线：更柔和
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    for (let i = 1; i < tunnelCount; i++) {
      const y = playTopPad + i * rowH;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }
    for (let s = 1; s < slots; s++) {
      const x = left + s * colW;
      ctx.beginPath();
      ctx.moveTo(x, playTopPad);
      ctx.lineTo(x, playH);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 2;
    ctx.strokeRect(left, playTopPad, right - left, lawnH);
    ctx.restore();

    // 底部泥土：渐变
    const soilGrad = ctx.createLinearGradient(0, playH - 12, 0, playH + 4);
    soilGrad.addColorStop(0, 'rgba(120, 80, 40, 0.2)');
    soilGrad.addColorStop(0.5, 'rgba(101, 67, 33, 0.45)');
    soilGrad.addColorStop(1, 'rgba(80, 50, 25, 0.5)');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(left, playH - 4, right - left, 8);
  }

  /**
   * 绘制生命值
   */
  renderHealth(ctx, entity) {
    const width = 32;
    const height = 6;
    const x = entity.x;
    const y = entity.y - 12;

    const maxHealth = entity.maxHealth || entity.health || 1;
    const ratio = clamp((entity.health || 0) / maxHealth, 0, 1);
    const healthWidth = ratio * width;
    
    // 根据生命值设置颜色
    let healthColor;
    if (ratio > 0.6) healthColor = Theme.colors.ok;
    else if (ratio > 0.3) healthColor = Theme.colors.warning;
    else healthColor = Theme.colors.danger;

    // 背景
    ctx.save();
    roundRectPath(ctx, x, y, width, height, 3);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.fill();

    // 血量
    if (healthWidth > 0) {
      roundRectPath(ctx, x, y, healthWidth, height, 3);
      ctx.fillStyle = healthColor;
      ctx.fill();
    }

    // 描边
    roundRectPath(ctx, x, y, width, height, 3);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 蚂蚁中文名映射（通俗易懂）
   */
  getAntDisplayName(type) {
    const names = {
      Harvester: '搬运工',
      Thrower: '投掷手',
      ShortThrower: '短投',
      LongThrower: '长投',
      Fire: '火焰蚁',
      Wall: '盾蚁',
      Hungry: '大嘴蚁',
      Bodyguard: '保镖蚁',
      Ninja: '忍者蚁',
      Laser: '激光蚁'
    };
    return names[type] || type;
  }

  /**
   * 绘制蚂蚁选择界面（竖式，仅本关可用蚂蚁，显示冷却）
   */
  renderAntSelection(ctx) {
    const levelAnts = GameGlobal.databus.levelConfig?.ants || Object.keys(this.antTypes);
    const antTypes = levelAnts.filter(t => this.antTypes[t]);
    const pad = 12;
    const leftPanelW = this.grid.leftPanelW;
    const panelX = pad;
    const panelTop = 100;  // 分数面板下方
    const panelW = leftPanelW - pad * 2;
    const cols = 2;
    const itemGap = 6;
    const itemH = 28;
    const itemW = (panelW - itemGap) / cols;
    const gridTop = panelTop + 20;
    const gridLeft = panelX;

    drawPanel(ctx, panelX, panelTop, panelW, screenHeight - panelTop - pad, { fill: Theme.colors.panelStrong });
    drawText(ctx, '选蚂蚁', panelX + 10, panelTop + 6, {
      size: 11,
      color: Theme.colors.mutedText,
      baseline: 'top',
      weight: 'bold',
    });

    for (let i = 0; i < antTypes.length; i++) {
      const type = antTypes[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = gridLeft + col * (itemW + itemGap);
      const y = gridTop + row * (itemH + itemGap);
      const selected = this.selectedAntType === type;
      const meta = this.antMeta[type] || { foodCost: 0, color: '#ffffff', cooldownMs: 7500 };
      const affordable = meta.foodCost <= GameGlobal.databus.food;
      const cooldownRemain = GameGlobal.databus.antCooldowns?.[type] || 0;
      const onCooldown = cooldownRemain > 0;
      const available = affordable && !onCooldown;

      drawPanel(ctx, x, y, itemW, itemH, {
        radius: 8,
        fill: selected ? 'rgba(34,197,94,0.22)' : 'rgba(2,6,23,0.40)',
        stroke: selected ? 'rgba(34,197,94,0.70)' : Theme.colors.stroke,
        shadow: false,
      });

      if (onCooldown) {
        const ratio = cooldownRemain / (meta.cooldownMs || 7500);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(x, y, itemW, itemH * ratio);
      }

      const iconSize = 18;
      const iconX = x + 4;
      const iconY = y + 5;
      ctx.save();
      ctx.globalAlpha = available ? 1 : 0.45;
      renderAntIcon(ctx, type, iconX, iconY, iconSize, { color: meta.color });
      ctx.restore();

      drawText(ctx, this.getAntDisplayName(type), x + 26, y + 4, {
        size: 10,
        baseline: 'top',
        color: available ? Theme.colors.text : 'rgba(248,250,252,0.40)',
        weight: 'bold',
      });

      if (onCooldown) {
        drawText(ctx, `${Math.ceil(cooldownRemain/1000)}s`, x + itemW/2 - 8, y + itemH/2 - 4, { size: 9, align: 'center', baseline: 'middle', color: '#fff', weight: 'bold' });
      }

      const pillW = 24;
      const pillH = 14;
      const px = x + itemW - pillW - 4;
      const py = y + 5;
      drawPanel(ctx, px, py, pillW, pillH, { radius: 4, fill: 'rgba(15,23,42,0.60)', shadow: false });
      drawText(ctx, `${meta.foodCost}`, px + pillW / 2, py + pillH / 2, {
        size: 10,
        align: 'center',
        baseline: 'middle',
        weight: 'bold',
        color: available ? Theme.colors.text : 'rgba(248,250,252,0.45)'
      });
    }
  }

  /**
   * 更新游戏逻辑
   */
  update() {
    GameGlobal.databus.frame++;
    if (!GameGlobal.databus.isGameOver && !GameGlobal.databus.isPaused) {
      GameGlobal.databus.elapsedMs += this.dtMs;
      GameGlobal.databus.time = Math.floor(GameGlobal.databus.elapsedMs / 1000);
      Object.keys(GameGlobal.databus.antCooldowns || {}).forEach(type => {
        GameGlobal.databus.antCooldowns[type] = Math.max(0, GameGlobal.databus.antCooldowns[type] - this.dtMs);
      });
    }

    if (GameGlobal.databus.isGameOver) {
      return;
    }
    if (GameGlobal.databus.isPaused) {
      return;
    }

    this.spawnTimerMs += this.dtMs;
    this.beeGenerate();
    this.antsTakeActions();
    this.projectilesUpdate();
    this.beesTakeActions();
    GameGlobal.databus.animations = GameGlobal.databus.animations.filter(
      a => a.startMs + a.durationMs > GameGlobal.databus.elapsedMs
    );
  }

  /**
   * 游戏主循环
   */
  loop(ts = 0) {
    if (!this.lastTs) this.lastTs = ts;
    const rawDt = ts - this.lastTs;
    this.lastTs = ts;
    // 防止切后台后 dt 过大导致“瞬移/爆产粮”
    this.dtMs = Math.max(0, Math.min(50, rawDt || 16));

    this.update();
    this.render();
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }

  /**
   * 绑定触摸事件
   */
  bindTouchEvent() {
    wx.onTouchStart((e) => {
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;

      if (this.inLevelSelect && this.levelSelect?.visible) {
        if (this.levelSelect.handleTouch(x, y)) return;
        return;
      }

      // 菜单返回确认弹窗
      if (GameGlobal.databus.menuConfirmVisible) {
        if (this.gameInfo.menuConfirmButton && x >= this.gameInfo.menuConfirmButton.x && x <= this.gameInfo.menuConfirmButton.x + this.gameInfo.menuConfirmButton.w &&
            y >= this.gameInfo.menuConfirmButton.y && y <= this.gameInfo.menuConfirmButton.y + this.gameInfo.menuConfirmButton.h) {
          GameGlobal.databus.menuConfirmVisible = false;
          if (GameGlobal.levelSelect) GameGlobal.levelSelect.show();
          return;
        }
        if (this.gameInfo.menuCancelButton && x >= this.gameInfo.menuCancelButton.x && x <= this.gameInfo.menuCancelButton.x + this.gameInfo.menuCancelButton.w &&
            y >= this.gameInfo.menuCancelButton.y && y <= this.gameInfo.menuCancelButton.y + this.gameInfo.menuCancelButton.h) {
          GameGlobal.databus.menuConfirmVisible = false;
          return;
        }
        const cardW = Math.min(280, screenWidth - 40);
        const cardH = 140;
        const cardX = (screenWidth - cardW) / 2;
        const cardY = (screenHeight - cardH) / 2;
        if (x >= cardX && x <= cardX + cardW && y >= cardY && y <= cardY + cardH) return;
        GameGlobal.databus.menuConfirmVisible = false;
        return;
      }

      // 返回菜单（弹出确认）
      if (this.gameInfo.menuButton) {
        const mb = this.gameInfo.menuButton;
        if (x >= mb.x && x <= mb.x + mb.w && y >= mb.y && y <= mb.y + mb.h) {
          GameGlobal.databus.menuConfirmVisible = true;
          return;
        }
      }

      // 音效开关
      if (this.gameInfo.muteButton) {
        const mb = this.gameInfo.muteButton;
        if (x >= mb.x && x <= mb.x + mb.w && y >= mb.y && y <= mb.y + mb.h) {
          GameGlobal.musicManager.toggleMute();
          if (!GameGlobal.musicManager.muted) GameGlobal.musicManager.playSound('attack');
          return;
        }
      }

      // 暂停按钮
      if (this.gameInfo.pauseButton) {
        const b = this.gameInfo.pauseButton;
        const inBtn = x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
        if (inBtn) {
          GameGlobal.databus.isPaused = !GameGlobal.databus.isPaused;
          GameGlobal.musicManager.playSound('attack');
          return;
        }
      }

      if (GameGlobal.databus.isGameOver) {
        if (this.gameInfo.nextLevelButton) {
          const b = this.gameInfo.nextLevelButton;
          if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
            this.start(this.currentLevelId + 1);
            return;
          }
        }
        if (this.gameInfo.levelSelectButton) {
          const b = this.gameInfo.levelSelectButton;
          if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
            if (GameGlobal.levelSelect) GameGlobal.levelSelect.show();
            return;
          }
        }
        if (this.gameInfo.restartButton) {
          const b = this.gameInfo.restartButton;
          if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
            this.start(this.currentLevelId);
            return;
          }
        }
        return;
      }

      // 左侧蚂蚁选择（竖式卡槽）
      if (x < this.grid.leftPad) {
        const antTypes = Object.keys(this.antTypes);
        const pad = 12;
        const panelTop = 100;
        const panelW = this.grid.leftPanelW - pad * 2;
        const cols = 2;
        const itemGap = 6;
        const itemH = 28;
        const itemW = (panelW - itemGap) / cols;
        const gridTop = panelTop + 20;
        const gridLeft = pad;

        if (y < gridTop) return;

        const rowStride = itemH + itemGap;
        const row = Math.floor((y - gridTop) / rowStride);
        if (row < 0 || row > 4) return;

        const col = Math.floor((x - gridLeft) / (itemW + itemGap));
        if (col < 0 || col >= cols) return;

        const index = row * cols + col;
        if (index < 0 || index >= antTypes.length) return;

        const cardX = gridLeft + col * (itemW + itemGap);
        const cardY = gridTop + row * rowStride;
        const inCard = x >= cardX && x <= cardX + itemW && y >= cardY && y <= cardY + itemH;
        if (!inCard) return;

        const type = antTypes[index];
        const meta = this.antMeta[type];
        if (!meta) return;
        if (meta.foodCost > GameGlobal.databus.food) {
          GameGlobal.databus.showToast('食物不足');
          return;
        }
        this.selectedAntType = type;
        GameGlobal.musicManager.playSound('attack');
      } else {
        // 部署蚂蚁（点击格子区域）
        this.deployAnt(x, y);
      }
    });

    wx.onTouchMove((e) => {
      if (e.touches.length === 0) return;
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;
      if (this.inLevelSelect && this.levelSelect?.visible && this.levelSelect.bestiaryVisible) {
        this.levelSelect.handleTouchMove(x, y);
      }
    });

    wx.onTouchEnd((e) => {
      if (this.inLevelSelect && this.levelSelect?.visible && this.levelSelect.bestiaryVisible) {
        this.levelSelect.handleTouchEnd();
      }
    });
  }
}
