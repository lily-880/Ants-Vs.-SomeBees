/**
 * 背景类
 */
import Sprite from '../base/sprite';

const W = () => (typeof screenWidth !== 'undefined' ? screenWidth : 375);
const H = () => (typeof screenHeight !== 'undefined' ? screenHeight : 667);

export default class BackGround extends Sprite {
  constructor(img) {
    super(img, 0, 0, W(), H(), '#87CEEB');
  }

  update() {}

  render(ctx) {
    if (this.img && this.img.src) {
      super.render(ctx);
      return;
    }
    const w = W();
    const h = H();

    // 多层渐变：天空 → 远山 → 草地
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    skyGrad.addColorStop(0, '#7DD3FC');
    skyGrad.addColorStop(0.4, '#93C5FD');
    skyGrad.addColorStop(0.7, '#A5D6FF');
    skyGrad.addColorStop(1, '#BAE6FD');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.5);

    const hillGrad = ctx.createLinearGradient(0, h * 0.35, 0, h);
    hillGrad.addColorStop(0, '#86EFAC');
    hillGrad.addColorStop(0.2, '#4ADE80');
    hillGrad.addColorStop(0.5, '#22C55E');
    hillGrad.addColorStop(0.85, '#16A34A');
    hillGrad.addColorStop(1, '#15803D');
    ctx.fillStyle = hillGrad;
    ctx.fillRect(0, h * 0.35, w, h);

    // 远景山丘轮廓
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#14532D';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.2, h * 0.6, w * 0.4, h * 0.75);
    ctx.quadraticCurveTo(w * 0.6, h * 0.65, w * 0.8, h * 0.78);
    ctx.quadraticCurveTo(w * 1.1, h * 0.7, w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.3, h * 0.7, w * 0.5, h * 0.82);
    ctx.quadraticCurveTo(w * 0.7, h * 0.72, w * 1.2, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 云朵：多组、不同透明度与大小
    const clouds = [
      { x: 0.08, y: 0.06, r: 32, a: 0.22 },
      { x: 0.14, y: 0.1, r: 24, a: 0.18 },
      { x: 0.2, y: 0.05, r: 28, a: 0.2 },
      { x: 0.68, y: 0.04, r: 20, a: 0.16 },
      { x: 0.75, y: 0.09, r: 26, a: 0.2 },
      { x: 0.82, y: 0.06, r: 18, a: 0.14 },
      { x: 0.35, y: 0.12, r: 16, a: 0.12 },
      { x: 0.55, y: 0.08, r: 22, a: 0.15 },
    ];
    ctx.save();
    ctx.fillStyle = '#fff';
    clouds.forEach(c => {
      ctx.globalAlpha = c.a;
      ctx.beginPath();
      ctx.arc(w * c.x, h * c.y, c.r, 0, Math.PI * 2);
      ctx.arc(w * c.x + c.r * 0.6, h * c.y - c.r * 0.2, c.r * 0.7, 0, Math.PI * 2);
      ctx.arc(w * c.x + c.r * 1.1, h * c.y, c.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 底部泥土/草地纹理（简单噪点感）
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#422006';
    for (let i = 0; i < 80; i++) {
      const px = (i * 17 + 3) % w;
      const py = h - (i * 11 % 24) - 8;
      ctx.fillRect(px, py, 3, 2);
    }
    ctx.restore();
  }
}
