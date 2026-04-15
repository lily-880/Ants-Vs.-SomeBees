/**
 * 选关界面（参考 PVZ1）
 */
import { Theme, drawPanel, drawText } from '../utils/ui';
import { LEVELS, getUnlockedLevels } from '../levels';
import { renderAntIcon, renderBeeIcon } from '../utils/art';
import { ANTS, BEES } from '../data/bestiary';

export default class LevelSelect {
  constructor(main) {
    this.main = main;
    this.visible = false;
    this.levels = LEVELS;
    this.buttons = [];
    this.bestiaryVisible = false;
    this.bestiaryScrollY = 0;
    this.bestiaryTouchStartY = 0;
    this.bestiaryTouchStartScroll = 0;
  }

  show() {
    this.visible = true;
    this.main.inLevelSelect = true;
    cancelAnimationFrame(this.main.aniId);
    this.main.aniId = requestAnimationFrame(this.renderLoop.bind(this));
  }

  hide() {
    this.visible = false;
    this.main.inLevelSelect = false;
    cancelAnimationFrame(this.main.aniId);
    this.main.start(this.main.currentLevelId);
  }

  renderLoop() {
    if (!this.visible) return;
    const cvs = globalThis.canvas;
    if (cvs) {
      const ctx = cvs.getContext('2d');
      this.render(ctx);
    }
    this.main.aniId = requestAnimationFrame(this.renderLoop.bind(this));
  }

  render(ctx) {
    const cvs = globalThis.canvas;
    const w = globalThis.screenWidth || (cvs ? cvs.width : 375);
    const h = globalThis.screenHeight || (cvs ? cvs.height : 667);
    if (!cvs || !ctx) return;
    ctx.clearRect(0, 0, w, h);

    if (this.bestiaryVisible) {
      this.renderBestiary(ctx, w, h);
      return;
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#1e3a5f');
    gradient.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    drawText(ctx, '蚂蚁 vs 蜜蜂', w / 2, 36, {
      size: 30,
      align: 'center',
      baseline: 'top',
      weight: 'bold',
    });

    drawText(ctx, '选择关卡', w / 2, 82, {
      size: 15,
      align: 'center',
      baseline: 'top',
      color: Theme.colors.mutedText,
    });

    const unlocked = getUnlockedLevels();
    const cols = 5;
    const pad = 24;
    const gap = 18;
    const btnW = (w - pad * 2 - gap * (cols - 1)) / cols;
    const btnH = 58;
    this.buttons = [];

    this.levels.forEach((level, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (btnW + gap);
      const y = 118 + row * (btnH + gap);
      const isUnlocked = unlocked.includes(level.id);

      drawPanel(ctx, x, y, btnW, btnH, {
        fill: isUnlocked ? 'rgba(34,197,94,0.32)' : 'rgba(51,65,85,0.35)',
        stroke: isUnlocked ? 'rgba(74,222,128,0.55)' : 'rgba(100,116,139,0.4)',
        shadow: isUnlocked,
      });

      drawText(ctx, `${level.id}`, x + btnW / 2, y + 16, {
        size: 22,
        align: 'center',
        baseline: 'top',
        weight: 'bold',
        color: isUnlocked ? Theme.colors.text : Theme.colors.mutedText,
      });

      drawText(ctx, `${level.waves}波`, x + btnW / 2, y + 38, {
        size: 11,
        align: 'center',
        baseline: 'top',
        color: Theme.colors.mutedText,
      });

      if (!isUnlocked) {
        ctx.save();
        ctx.font = 'bold 26px Arial';
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('锁', x + btnW / 2, y + btnH / 2);
        ctx.restore();
      }

      this.buttons.push({ level, x, y, w: btnW, h: btnH, unlocked: isUnlocked });
    });

    const bestiaryBtnW = 56;
    const bestiaryBtnH = 32;
    const bestiaryX = w - pad - bestiaryBtnW;
    const bestiaryY = h - pad - bestiaryBtnH;
    this.bestiaryButton = { x: bestiaryX, y: bestiaryY, w: bestiaryBtnW, h: bestiaryBtnH };
    drawPanel(ctx, bestiaryX, bestiaryY, bestiaryBtnW, bestiaryBtnH, {
      fill: 'rgba(139,92,246,0.35)',
      stroke: 'rgba(167,139,250,0.5)',
      shadow: false,
    });
    drawText(ctx, '图鉴', bestiaryX + bestiaryBtnW / 2, bestiaryY + bestiaryBtnH / 2, {
      size: 14,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });

    const debugMode = typeof GameGlobal !== 'undefined' && GameGlobal.debugMode;
    const debugBtnW = 56;
    const debugBtnH = 32;
    const debugX = pad;
    const debugY = h - pad - debugBtnH;
    this.debugButton = { x: debugX, y: debugY, w: debugBtnW, h: debugBtnH };
    drawPanel(ctx, debugX, debugY, debugBtnW, debugBtnH, {
      fill: debugMode ? 'rgba(34,197,94,0.4)' : 'rgba(100,116,139,0.3)',
      stroke: debugMode ? 'rgba(74,222,128,0.6)' : 'rgba(148,163,184,0.4)',
      shadow: false,
    });
    drawText(ctx, '调试', debugX + debugBtnW / 2, debugY + debugBtnH / 2, {
      size: 13,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });
  }

  renderBestiary(ctx, w, h) {
    ctx.fillStyle = 'rgba(2,6,23,0.88)';
    ctx.fillRect(0, 0, w, h);

    const pad = 12;
    const cardW = Math.min(360, w - pad * 2);
    const cardH = Math.min(580, h - pad * 2);
    const cardX = (w - cardW) / 2;
    const cardY = (h - cardH) / 2;
    drawPanel(ctx, cardX, cardY, cardW, cardH, { fill: 'rgba(15,23,42,0.92)', gradient: true });

    drawText(ctx, '图鉴', w / 2, cardY + 14, {
      size: 20,
      align: 'center',
      baseline: 'top',
      weight: 'bold',
    });

    const closeBtnW = 64;
    const closeBtnH = 28;
    const closeX = cardX + cardW - closeBtnW - 10;
    const closeY = cardY + 10;
    this.bestiaryCloseButton = { x: closeX, y: closeY, w: closeBtnW, h: closeBtnH };
    drawPanel(ctx, closeX, closeY, closeBtnW, closeBtnH, { fill: 'rgba(71,85,105,0.8)', shadow: false });
    drawText(ctx, '关闭', closeX + closeBtnW / 2, closeY + closeBtnH / 2, {
      size: 13,
      align: 'center',
      baseline: 'middle',
      weight: 'bold',
      color: Theme.colors.text,
    });

    const contentTop = cardY + 46;
    const rowH = 38;
    const colW = cardW / 2 - 8;
    const contentPad = 12;

    const antsHeight = 18 + Math.ceil(ANTS.length / 2) * rowH;
    const beeStart = contentTop + antsHeight + 16;
    const beesHeight = 18 + Math.ceil(BEES.length / 2) * rowH;
    const contentHeight = beeStart - contentTop + beesHeight;
    const visibleHeight = cardH - (contentTop - cardY) - contentPad;
    this.bestiaryMaxScrollY = Math.max(0, contentHeight - visibleHeight);
    this.bestiaryScrollY = Math.min(this.bestiaryScrollY, this.bestiaryMaxScrollY);

    const scrollContentTop = contentTop;
    const scrollContentBottom = scrollContentTop + visibleHeight;

    ctx.save();
    ctx.beginPath();
    ctx.rect(cardX, scrollContentTop, cardW - 4, visibleHeight);
    ctx.clip();

    ctx.translate(0, -this.bestiaryScrollY);

    drawText(ctx, '蚂蚁', cardX + 12, contentTop, { size: 13, baseline: 'top', color: Theme.colors.mutedText, weight: 'bold' });
    ANTS.forEach((ant, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = cardX + 12 + col * colW;
      const y = contentTop + 18 + row * rowH;
      ctx.save();
      renderAntIcon(ctx, ant.id, x, y - 2, 22, { color: '#32CD32' });
      ctx.restore();
      drawText(ctx, ant.name, x + 32, y, { size: 12, baseline: 'middle', weight: 'bold' });
      drawText(ctx, `消耗${ant.cost} · ${ant.desc}`, x + 32, y + 10, { size: 9, baseline: 'top', color: Theme.colors.mutedText });
    });

    drawText(ctx, '蜜蜂', cardX + 12, beeStart, { size: 13, baseline: 'top', color: Theme.colors.mutedText, weight: 'bold' });
    BEES.forEach((bee, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = cardX + 12 + col * colW;
      const y = beeStart + 18 + row * rowH;
      ctx.save();
      renderBeeIcon(ctx, bee.id, x, y - 2, 22);
      ctx.restore();
      drawText(ctx, bee.name, x + 32, y, { size: 12, baseline: 'middle', weight: 'bold' });
      drawText(ctx, bee.desc, x + 32, y + 10, { size: 9, baseline: 'top', color: Theme.colors.mutedText });
    });

    ctx.restore();

    if (this.bestiaryMaxScrollY > 0) {
      const barW = 6;
      const barX = cardX + cardW - barW - 6;
      const barH = visibleHeight - 16;
      const barY = scrollContentTop + 8;
      ctx.fillStyle = 'rgba(100,116,139,0.3)';
      ctx.fillRect(barX, barY, barW, barH);
      const thumbH = Math.max(24, barH * (visibleHeight / contentHeight));
      const thumbY = barY + (barH - thumbH) * (this.bestiaryScrollY / this.bestiaryMaxScrollY);
      ctx.fillStyle = 'rgba(148,163,184,0.6)';
      ctx.fillRect(barX, thumbY, barW, thumbH);
    }
  }

  handleTouch(x, y) {
    if (this.bestiaryVisible) {
      if (this.bestiaryCloseButton && x >= this.bestiaryCloseButton.x && x <= this.bestiaryCloseButton.x + this.bestiaryCloseButton.w &&
          y >= this.bestiaryCloseButton.y && y <= this.bestiaryCloseButton.y + this.bestiaryCloseButton.h) {
        this.bestiaryVisible = false;
        return true;
      }
      this.bestiaryTouchStartY = y;
      this.bestiaryTouchStartScroll = this.bestiaryScrollY;
      return true;
    }

    if (this.bestiaryButton && x >= this.bestiaryButton.x && x <= this.bestiaryButton.x + this.bestiaryButton.w &&
        y >= this.bestiaryButton.y && y <= this.bestiaryButton.y + this.bestiaryButton.h) {
      this.bestiaryVisible = true;
      this.bestiaryScrollY = 0;
      return true;
    }

    if (this.debugButton && x >= this.debugButton.x && x <= this.debugButton.x + this.debugButton.w &&
        y >= this.debugButton.y && y <= this.debugButton.y + this.debugButton.h) {
      if (typeof GameGlobal !== 'undefined') {
        GameGlobal.debugMode = !GameGlobal.debugMode;
      }
      return true;
    }

    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h && btn.unlocked) {
        this.main.currentLevelId = btn.level.id;
        this.hide();
        return true;
      }
    }
    return false;
  }

  handleTouchMove(x, y) {
    if (this.bestiaryVisible && typeof this.bestiaryTouchStartY === 'number') {
      const dy = y - this.bestiaryTouchStartY;
      this.bestiaryScrollY = Math.max(0, Math.min(this.bestiaryMaxScrollY || 0, this.bestiaryTouchStartScroll + dy));
      this.bestiaryTouchStartY = y;
      this.bestiaryTouchStartScroll = this.bestiaryScrollY;
      return true;
    }
    return false;
  }

  handleTouchEnd() {
    if (this.bestiaryVisible) {
      this.bestiaryTouchStartY = null;
      return true;
    }
    return false;
  }
}
