import { clamp } from './ui';

function withAlpha(color, a) {
  if (!color) return color;
  // 支持 hex 简单降级：直接用 rgba 白色覆盖
  return `rgba(255,255,255,${a})`;
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.closePath();
}

function line(ctx, x1, y1, x2, y2, w = 2) {
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function renderAntArt(ctx, ant) {
  const w = ant.width || 32;
  const h = ant.height || 32;
  const cx = ant.x + w / 2;
  const cy = ant.y + h / 2;

  const body = ant.color || '#32CD32';
  const stroke = 'rgba(0,0,0,0.22)';
  const eye = 'rgba(2,6,23,0.70)';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(-1, 1);
  const elapsed = (typeof GameGlobal !== 'undefined' && GameGlobal.databus) ? GameGlobal.databus.elapsedMs : 0;
  const bob = Math.sin(elapsed * 0.003) * 0.8;
  ctx.translate(0, bob);

  // 受击闪烁
  const flash = clamp((ant.hitFlashMs || 0) / 120, 0, 1);

  // 阴影（更柔和）
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = 'rgba(2,6,23,0.9)';
  ellipse(ctx, 0, 13, 14, 5);
  ctx.fill();
  ctx.restore();

  // 身体三段（径向渐变，中心高光）
  const bodyGrad = (ox, oy, r) => {
    const g = ctx.createRadialGradient(ox - 2, oy - 2, 0, ox, oy, r);
    g.addColorStop(0, 'rgba(255,255,255,0.4)');
    g.addColorStop(0.35, body);
    g.addColorStop(1, body);
    return g;
  };
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ctx.fillStyle = bodyGrad(-6, 2, 8);
  ellipse(ctx, -6, 2, 7, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = bodyGrad(2, 4, 10);
  ellipse(ctx, 2, 4, 9, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = bodyGrad(9, 6, 11);
  ellipse(ctx, 9, 6, 10, 8); ctx.fill(); ctx.stroke();

  // 触角（更细腻）
  ctx.strokeStyle = 'rgba(15,23,42,0.55)';
  ctx.lineCap = 'round';
  line(ctx, -10, -2, -15, -8, 1.8);
  line(ctx, -6, -2, -8, -10, 1.8);

  // 眼睛（高光）
  ctx.fillStyle = eye;
  circle(ctx, -9, 2, 1.3); ctx.fill();
  circle(ctx, -7, 3, 1.1); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  circle(ctx, -9.5, 1.5, 0.4); ctx.fill();
  circle(ctx, -7.5, 2.5, 0.35); ctx.fill();

  // 腿
  ctx.strokeStyle = 'rgba(15,23,42,0.5)';
  line(ctx, -2, 8, -10, 12, 2);
  line(ctx, 4, 9, -2, 14, 2);
  line(ctx, 10, 10, 6, 16, 2);

  // 类型特征
  const kind = ant.kind || 'Ant';
  switch (kind) {
    case 'Harvester': {
      // 背粮包
      ctx.fillStyle = 'rgba(250,204,21,0.92)';
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ellipse(ctx, 12, 2, 5, 5);
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'Thrower':
    case 'ShortThrower':
    case 'LongThrower': {
      // 叶片发射器
      ctx.fillStyle = 'rgba(34,197,94,0.95)';
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      ellipse(ctx, -1, -6, 8, 3, -0.35);
      ctx.fill(); ctx.stroke();
      // 长短标记
      ctx.fillStyle = kind === 'LongThrower' ? 'rgba(59,130,246,0.9)' : (kind === 'ShortThrower' ? 'rgba(245,158,11,0.9)' : 'rgba(255,255,255,0.7)');
      circle(ctx, 7, -5, 1.6);
      ctx.fill();
      break;
    }
    case 'Wall': {
      // 盾牌
      ctx.fillStyle = 'rgba(148,163,184,0.95)';
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.lineTo(8, -2);
      ctx.lineTo(6, 10);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'Fire': {
      // 火焰纹
      ctx.fillStyle = 'rgba(249,115,22,0.95)';
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.moveTo(7, -2);
      ctx.quadraticCurveTo(14, 2, 10, 10);
      ctx.quadraticCurveTo(6, 6, 7, -2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'Hungry': {
      // 大嘴
      ctx.fillStyle = 'rgba(2,6,23,0.75)';
      ctx.beginPath();
      ctx.arc(-6, 6, 5, 0.15 * Math.PI, 1.15 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(248,250,252,0.9)';
      circle(ctx, -9, 7, 0.9); ctx.fill();
      circle(ctx, -6, 9, 0.9); ctx.fill();
      break;
    }
    case 'Bodyguard': {
      // 外壳
      ctx.fillStyle = 'rgba(100,116,139,0.9)';
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ellipse(ctx, 7, 6, 11, 9);
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'Ninja': {
      // 面罩
      ctx.fillStyle = 'rgba(2,6,23,0.72)';
      ellipse(ctx, -6, 2, 8, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(248,250,252,0.85)';
      circle(ctx, -9, 2, 1.2); ctx.fill();
      break;
    }
    case 'Laser': {
      // 水晶/激光器
      ctx.fillStyle = 'rgba(167,139,250,0.95)';
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(6, -4);
      ctx.lineTo(0, 2);
      ctx.lineTo(-6, -4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(167,139,250,0.65)';
      line(ctx, 2, -2, 14, -6, 2);
      break;
    }
    default:
      break;
  }

  // 受击高亮层
  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = flash * 0.6;
    ctx.fillStyle = withAlpha('#fff', 0.6);
    ellipse(ctx, 2, 4, 18, 14);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function renderAntIcon(ctx, kind, x, y, size = 26, opts = {}) {
  const temp = {
    x,
    y,
    width: size,
    height: size,
    kind,
    color: opts.color || '#32CD32',
    hitFlashMs: opts.hitFlashMs || 0,
  };
  renderAntArt(ctx, temp);
}

export function renderBeeArt(ctx, bee) {
  const w = bee.width || 32;
  const h = bee.height || 32;
  const cx = bee.x + w / 2;
  const cy = bee.y + h / 2;

  const kind = bee.kind || 'Bee';
  const bodyColors = {
    Bee: 'rgba(248,113,113,0.95)',
    Wasp: 'rgba(245,158,11,0.95)',
    Boss: 'rgba(147,51,234,0.95)',
    ConeBee: 'rgba(245,158,11,0.95)',
    BucketBee: 'rgba(107,114,128,0.95)',
    FastBee: 'rgba(16,185,129,0.95)',
    ShieldBee: 'rgba(229,231,235,0.95)',
    ArmoredBee: 'rgba(75,85,99,0.95)',
  };
  const body = bodyColors[kind] || bodyColors.Bee;
  const stripe = 'rgba(2,6,23,0.55)';
  const stroke = 'rgba(0,0,0,0.20)';
  const flash = clamp((bee.hitFlashMs || 0) / 120, 0, 1);

  ctx.save();
  ctx.translate(cx, cy);
  if (bee.spawnFadeMs > 0) {
    ctx.globalAlpha = 1 - (bee.spawnFadeMs / 220) * 0.6;
  }

  // 阴影
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = 'rgba(2,6,23,0.9)';
  ellipse(ctx, 0, 13, 14, 5);
  ctx.fill();
  ctx.restore();

  // 翅膀（半透明、渐变）
  ctx.save();
  const wingGrad = ctx.createRadialGradient(2, -8, 0, 2, -8, 12);
  wingGrad.addColorStop(0, 'rgba(248,250,252,0.7)');
  wingGrad.addColorStop(0.6, 'rgba(226,232,240,0.5)');
  wingGrad.addColorStop(1, 'rgba(203,213,225,0.25)');
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = wingGrad;
  ellipse(ctx, 2, -8, 10, 5, -0.35); ctx.fill();
  ellipse(ctx, 6, -6, 9, 4, 0.15); ctx.fill();
  ctx.restore();

  // 身体（径向渐变）
  const beeBodyGrad = ctx.createRadialGradient(0, 0, 0, 2, 3, 16);
  beeBodyGrad.addColorStop(0, 'rgba(255,255,255,0.35)');
  beeBodyGrad.addColorStop(0.4, body);
  beeBodyGrad.addColorStop(1, body);
  ctx.fillStyle = beeBodyGrad;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ellipse(ctx, 2, 3, 14, 9);
  ctx.fill(); ctx.stroke();

  // 条纹（更清晰）
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  line(ctx, -6, 0, -2, 8, 2.5);
  line(ctx, 0, -1, 4, 8, 2.5);
  line(ctx, 6, 0, 10, 7, 2.5);

  // 头（渐变）
  const headGrad = ctx.createRadialGradient(-12, 0, 0, -10, 2, 8);
  headGrad.addColorStop(0, 'rgba(30,41,59,0.9)');
  headGrad.addColorStop(1, 'rgba(15,23,42,0.85)');
  ctx.fillStyle = headGrad;
  ellipse(ctx, -10, 2, 6, 5);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // 眼睛（高光）
  ctx.fillStyle = 'rgba(248,250,252,0.95)';
  circle(ctx, -12, 1, 1.2); ctx.fill();
  ctx.fillStyle = 'rgba(2,6,23,0.85)';
  circle(ctx, -12, 1, 0.6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  circle(ctx, -12.3, 0.7, 0.25); ctx.fill();

  // 毒针
  ctx.strokeStyle = 'rgba(15,23,42,0.65)';
  line(ctx, 15, 4, 19, 6, 2);

  // Boss 皇冠
  if (kind === 'Boss') {
    ctx.fillStyle = 'rgba(250,204,21,0.95)';
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(-2, -14);
    ctx.lineTo(2, -10);
    ctx.lineTo(6, -14);
    ctx.lineTo(10, -10);
    ctx.lineTo(-6, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = flash * 0.6;
    ctx.fillStyle = withAlpha('#fff', 0.6);
    ellipse(ctx, 2, 3, 18, 12);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function renderBeeIcon(ctx, kind, x, y, size = 28, opts = {}) {
  const temp = {
    x,
    y,
    width: size,
    height: size,
    kind: kind || 'Bee',
    hitFlashMs: 0,
  };
  renderBeeArt(ctx, temp);
}

