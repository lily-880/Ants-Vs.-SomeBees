/**
 * 游戏状态和数据管理
 */
export default class DataBus {
  constructor() {
    this.reset();
  }

  reset(levelConfig) {
    this.frame = 0;
    this.score = 0;
    this.food = 2;
    this.isGameOver = false;
    this.isVictory = false;
    this.ants = [];
    this.bees = [];
    this.projectiles = [];
    this.animations = [];
    this.places = [];
    this.activeBees = [];
    this.time = 0;
    this.elapsedMs = 0;
    this.toast = null;
    this.isPaused = false;
    this.menuConfirmVisible = false;
    this.shakeMs = 0;
    this.shakeAmp = 0;
    this.hasSpawnedBeesOnce = false;

    // 关卡与波次
    this.currentLevel = levelConfig?.id || 1;
    this.levelConfig = levelConfig || null;
    this.currentWave = 1;
    this.wavesToWin = levelConfig?.waves || 5;
    this.beesSpawnedThisWave = 0;
    this.beesPerWave = levelConfig?.beesPerWave || 3;
    this.waveRestUntilMs = 0;
    this.waveStartMs = 0;
    this.wavePromptUntilMs = 0;

    // 蚂蚁卡槽冷却 { Harvester: 0, Thrower: 7500, ... }
    this.antCooldowns = {};

    // 可调参配置（由关卡覆盖，此处为默认）
    this.config = {
      // 蜂出怪节奏：前慢后快（start -> min）
      spawnIntervalMsStart: 6000,   // 开局约 6 秒出第一只，给足布局时间
      spawnIntervalMsMin: 2500,     // 后期最低 2.5 秒一只
      spawnIntervalDecayMs: 180000, // 约 3 分钟内保持较慢节奏
      maxBeesOnScreen: 8,           // 同屏上限
      beeSpeedPxPerSec: 52,         // 普通蜜蜂速度（降低）
      waspSpeedPxPerSec: 70,        // 黄蜂速度（降低）
      bossSpeedPxPerSec: 38,        // Boss 速度（降低）
      harvesterFoodIntervalMs: 4500 // 采集蚁产粮间隔（降低产量）
    };
  }

  /**
   * 游戏结束
   */
  gameOver() {
    this.isGameOver = true;
  }

  showToast(text, durationMs = 1500) {
    this.toast = {
      text,
      untilMs: this.elapsedMs + durationMs,
    };
  }

  /**
   * 对象池管理
   */
  pool = {
    ants: [],
    bees: [],

    /**
     * 从对象池获取对象
     */
    getItemByClass(name, Class) {
      if (this[name].length > 0) {
        return this[name].shift();
      } else {
        return new Class();
      }
    },

    /**
     * 回收对象到对象池
     */
    recover(name, item) {
      this[name].push(item);
    }
  };
}
