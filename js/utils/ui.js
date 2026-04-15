export const Theme = {
  colors: {
    text: '#F8FAFC',
    mutedText: 'rgba(248,250,252,0.82)',
    panel: 'rgba(15, 23, 42, 0.68)',
    panelStrong: 'rgba(15, 23, 42, 0.82)',
    stroke: 'rgba(255,255,255,0.18)',
    accent: '#22C55E',
    danger: '#EF4444',
    warning: '#F59E0B',
    ok: '#22C55E',
    shadow: 'rgba(0,0,0,0.28)',
  },
  radius: 16,
  font: {
    ui: 'Arial',
  },
};

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = clamp(r, 0, Math.min(w, h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawPanel(ctx, x, y, w, h, opts = {}) {
  const {
    radius = Theme.radius,
    fill = Theme.colors.panel,
    stroke = Theme.colors.stroke,
    shadow = true,
    gradient = false,
  } = opts;

  ctx.save();
  if (shadow) {
    ctx.shadowColor = Theme.colors.shadow;
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
  }
  roundRectPath(ctx, x, y, w, h, radius);
  if (gradient && typeof fill === 'string') {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, fill);
    g.addColorStop(0.5, fill);
    g.addColorStop(1, 'rgba(15,23,42,0.92)');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = fill;
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function drawText(ctx, text, x, y, opts = {}) {
  const {
    size = 16,
    color = Theme.colors.text,
    align = 'left',
    baseline = 'alphabetic',
    weight = 'normal',
  } = opts;
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${Theme.font.ui}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawPill(ctx, x, y, w, h, opts = {}) {
  const {
    fill = Theme.colors.panelStrong,
    stroke = Theme.colors.stroke,
  } = opts;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

