/**
 * 游戏信息显示类
 */
import EventEmitter from '../libs/tinyemitter';
import { Theme, drawPanel, drawText, drawPill } from '../utils/ui';

export default class GameInfo extends EventEmitter {
  constructor() {
    super();
    this.score = 0;
    this.food = 2;
    this.time = 0;
    this.restartButton = null;
    this.pauseButton = null;
  }

  /**
   * 渲染游戏信息（左侧紧凑面板，不遮挡格子）
   */
  render(ctx) {
    const pad = 12;
    const leftPanelW = 168;
    const panelW = leftPanelW - pad * 2;
    const panelH = 82;
    const x = pad;
    const y = pad;
    drawPanel(ctx, x, y, panelW, panelH, { fill: Theme.colors.panelStrong, gradient: true });

    drawText(ctx, '蚂蚁 vs 蜜蜂', x + 10, y + 14, {
      size: 12,
      color: Theme.colors.mutedText,
      baseline: 'top',
      weight: 'bold',
    });

    const rowY = y + 34;
    const pillH = 22;
    const pillGap = 6;
    const pillW = (panelW - 20 - pillGap) / 2;

    drawPill(ctx, x + 10, rowY, pillW, pillH);
    drawText(ctx, `分数 ${this.score}`, x + 10 + pillW / 2, rowY + pillH / 2, {
      size: 12,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
    });

    drawPill(ctx, x + 10 + pillW + pillGap, rowY, pillW, pillH);
    drawText(ctx, `食物 ${this.food}`, x + 10 + pillW + pillGap + pillW / 2, rowY + pillH / 2, {
      size: 12,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
    });

    drawPill(ctx, x + 10, rowY + pillH + 6, panelW - 20, pillH);
    const waveText = GameGlobal.databus.wavesToWin ? `波 ${GameGlobal.databus.currentWave}/${GameGlobal.databus.wavesToWin}` : `时间 ${this.time}s`;
    drawText(ctx, waveText, x + panelW / 2, rowY + pillH + 6 + pillH / 2, {
      size: 12,
      align: 'center',
      baseline: 'middle',
      color: Theme.colors.mutedText,
      weight: 'bold',
    });

    // 暂停按钮：避开微信胶囊，优先放胶囊左侧
    const btnW = 92;
    const btnH = 34;
    let bx, by;
    const menuRect = globalThis.menuButtonRect;
    if (menuRect && menuRect.left > btnW + 24) {
      bx = menuRect.left - 12 - btnW;
      by = menuRect.top + (menuRect.height - btnH) / 2;
    } else {
      bx = screenWidth - pad - btnW;
      by = pad;
    }
    this.pauseButton = { x: bx, y: by, w: btnW, h: btnH };
    drawPanel(ctx, bx, by, btnW, btnH, { fill: 'rgba(15,23,42,0.66)', shadow: false });
    drawText(ctx, GameGlobal.databus.isPaused ? '继续' : '暂停', bx + btnW / 2, by + btnH / 2, {
      size: 14,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });

    const muteBtnW = 44;
    const muteBtnH = 28;
    const muteX = bx - muteBtnW - 8;
    const muteY = by + (btnH - muteBtnH) / 2;
    this.muteButton = { x: muteX, y: muteY, w: muteBtnW, h: muteBtnH };
    drawPanel(ctx, muteX, muteY, muteBtnW, muteBtnH, { fill: GameGlobal.musicManager?.muted ? 'rgba(239,68,68,0.4)' : 'rgba(15,23,42,0.6)', shadow: false });
    drawText(ctx, GameGlobal.musicManager?.muted ? '静' : '音', muteX + muteBtnW / 2, muteY + muteBtnH / 2, {
      size: 13,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });

    const menuBtnW = 52;
    const menuBtnH = 28;
    const menuX = muteX - menuBtnW - 6;
    const menuY = muteY;
    this.menuButton = { x: menuX, y: menuY, w: menuBtnW, h: menuBtnH };
    drawPanel(ctx, menuX, menuY, menuBtnW, menuBtnH, { fill: 'rgba(71,85,105,0.7)', shadow: false });
    drawText(ctx, '菜单', menuX + menuBtnW / 2, menuY + menuBtnH / 2, {
      size: 12,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });

    // 绘制游戏结束界面
    if (GameGlobal.databus.isGameOver) {
      this.renderGameOver(ctx);
      return;
    }

    // 菜单返回确认弹窗
    if (GameGlobal.databus.menuConfirmVisible) {
      this.renderMenuConfirm(ctx);
      return;
    }

    // 波次提示
    const wavePrompt = GameGlobal.databus.wavePromptUntilMs;
    if (wavePrompt && GameGlobal.databus.elapsedMs < wavePrompt) {
      const remain = wavePrompt - GameGlobal.databus.elapsedMs;
      const alpha = Math.min(1, remain / 400);
      const scale = 0.92 + 0.08 * Math.min(1, (2500 - remain) / 300);
      const w = Math.min(280, screenWidth - 40);
      const h = 48;
      const wx = (screenWidth - w) / 2;
      const wy = screenHeight / 2 - 60;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(screenWidth / 2, wy + h / 2);
      ctx.scale(scale, scale);
      ctx.translate(-screenWidth / 2, -(wy + h / 2));
      drawPanel(ctx, wx, wy, w, h, { fill: 'rgba(34,197,94,0.9)', shadow: false });
      const waveNum = GameGlobal.databus.currentWave;
      const text = waveNum <= GameGlobal.databus.wavesToWin ? `第 ${waveNum} 波` : '通关！';
      drawText(ctx, text, screenWidth / 2, wy + h / 2, {
        size: 20,
        align: 'center',
        baseline: 'middle',
        weight: 'bold',
        color: '#fff',
      });
      ctx.restore();
    }

    // 顶部 Toast
    const toast = GameGlobal.databus.toast;
    if (toast && GameGlobal.databus.elapsedMs <= toast.untilMs) {
      const remain = toast.untilMs - GameGlobal.databus.elapsedMs;
      const alpha = Math.min(1, remain / 300);
      const w = Math.min(340, screenWidth - 40);
      const h = 40;
      const x = (screenWidth - w) / 2;
      const y = 18;
      ctx.save();
      ctx.globalAlpha = alpha;
      drawPanel(ctx, x, y, w, h, { fill: 'rgba(2,6,23,0.78)' });
      drawText(ctx, toast.text, screenWidth / 2, y + h / 2, {
        size: 14,
        align: 'center',
        baseline: 'middle',
        weight: 'bold',
        color: Theme.colors.text,
      });
      ctx.restore();
    }
  }

  /**
   * 渲染菜单返回确认弹窗
   */
  renderMenuConfirm(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, 0, screenWidth, screenHeight);
    ctx.restore();

    const cardW = Math.min(280, screenWidth - 40);
    const cardH = 140;
    const cardX = (screenWidth - cardW) / 2;
    const cardY = (screenHeight - cardH) / 2;
    drawPanel(ctx, cardX, cardY, cardW, cardH, { fill: 'rgba(15, 23, 42, 0.92)', gradient: true });

    drawText(ctx, '确定返回菜单？', screenWidth / 2, cardY + 28, {
      size: 18,
      align: 'center',
      baseline: 'top',
      weight: 'bold',
    });

    const btnW = 100;
    const btnH = 36;
    const btnGap = 16;
    const confirmX = screenWidth / 2 - btnW - btnGap / 2;
    const cancelX = screenWidth / 2 + btnGap / 2;
    const btnY = cardY + cardH - btnH - 20;

    this.menuConfirmButton = { x: confirmX, y: btnY, w: btnW, h: btnH };
    drawPanel(ctx, confirmX, btnY, btnW, btnH, { fill: Theme.colors.accent, stroke: 'rgba(255,255,255,0.22)', shadow: true });
    drawText(ctx, '确定', confirmX + btnW / 2, btnY + btnH / 2, {
      size: 15,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: '#052E16',
    });

    this.menuCancelButton = { x: cancelX, y: btnY, w: btnW, h: btnH };
    drawPanel(ctx, cancelX, btnY, btnW, btnH, { fill: 'rgba(71,85,105,0.88)', stroke: 'rgba(255,255,255,0.2)', shadow: false });
    drawText(ctx, '取消', cancelX + btnW / 2, btnY + btnH / 2, {
      size: 15,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });
  }

  /**
   * 渲染游戏结束界面（胜利/失败）
   */
  renderGameOver(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, 0, screenWidth, screenHeight);
    ctx.restore();

    const cardW = Math.min(340, screenWidth - 40);
    const cardH = GameGlobal.databus.isVictory ? 260 : 210;
    const cardX = (screenWidth - cardW) / 2;
    const cardY = (screenHeight - cardH) / 2;
    drawPanel(ctx, cardX, cardY, cardW, cardH, { fill: 'rgba(15, 23, 42, 0.9)', gradient: true });

    const title = GameGlobal.databus.isVictory ? '通关！' : '游戏结束';
    drawText(ctx, title, screenWidth / 2, cardY + 26, {
      size: 28,
      align: 'center',
      baseline: 'top',
      weight: 'bold',
    });

    drawText(ctx, `最终分数  ${this.score}`, screenWidth / 2, cardY + 78, {
      size: 18,
      align: 'center',
      baseline: 'top',
      color: Theme.colors.mutedText,
      weight: 'bold',
    });

    let btnY = cardY + cardH - 64;
    const btnW = Math.min(200, cardW - 44);
    const btnH = 40;
    const btnGap = 10;

    if (GameGlobal.databus.isVictory) {
      const reward = GameGlobal.databus.levelConfig?.reward;
      const antNames = { Harvester:'搬运工', Thrower:'投掷手', ShortThrower:'短投', LongThrower:'长投', Wall:'盾蚁', Fire:'火焰蚁', Hungry:'大嘴蚁', Bodyguard:'保镖蚁', Ninja:'忍者蚁', Laser:'激光蚁' };
      const rewardText = reward?.type === 'ant' ? `解锁：${antNames[reward.value] || reward.value}` : (reward?.type === 'food' ? '起始食物+1' : (reward?.type === 'cooldown' ? '冷却缩短10%' : ''));
      if (rewardText) {
        drawText(ctx, rewardText, screenWidth / 2, cardY + 110, { size: 14, align: 'center', baseline: 'top', color: Theme.colors.accent, weight: 'bold' });
      }
      btnY = cardY + cardH - 120;
      const nextBtnX = screenWidth / 2 - btnW - btnGap / 2;
      this.nextLevelButton = { x: nextBtnX, y: btnY, w: btnW, h: btnH };
      drawPanel(ctx, nextBtnX, btnY, btnW, btnH, { fill: Theme.colors.accent, stroke: 'rgba(255,255,255,0.22)', shadow: true });
      drawText(ctx, '下一关', nextBtnX + btnW / 2, btnY + btnH / 2, { size: 15, align: 'center', baseline: 'middle', weight: 'bold', color: '#052E16' });
      const selectBtnX = screenWidth / 2 + btnGap / 2;
      this.levelSelectButton = { x: selectBtnX, y: btnY, w: btnW, h: btnH };
      drawPanel(ctx, selectBtnX, btnY, btnW, btnH, { fill: 'rgba(71,85,105,0.88)', stroke: 'rgba(255,255,255,0.2)', gradient: true });
      drawText(ctx, '选关', selectBtnX + btnW / 2, btnY + btnH / 2, { size: 14, align: 'center', baseline: 'middle', weight: 'bold', color: '#fff' });
      btnY += btnH + btnGap;
    } else {
      this.nextLevelButton = null;
      this.levelSelectButton = null;
    }

    const btnX = screenWidth / 2 - btnW / 2;
    this.restartButton = { x: btnX, y: btnY, w: btnW, h: btnH };
    drawPanel(ctx, btnX, btnY, btnW, btnH, { fill: Theme.colors.accent, stroke: 'rgba(255,255,255,0.22)', shadow: true });
    drawText(ctx, GameGlobal.databus.isVictory ? '再玩一次' : '点击重新开始', screenWidth / 2, btnY + btnH / 2, {
      size: 16,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: '#07210F',
    });
  }

  /**
   * 更新游戏信息
   */
  update() {
    this.score = GameGlobal.databus.score;
    this.food = GameGlobal.databus.food;
    this.time = GameGlobal.databus.time;
  }
}
