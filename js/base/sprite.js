/**
 * 精灵类
 */
export default class Sprite {
  constructor(img, x, y, width, height, color = '#000') {
    this.img = img;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
  }

  /**
   * 渲染精灵
   */
  render(ctx) {
    if (this.img && this.img.src) {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    } else {
      // 绘制精美的图形
      this.renderShape(ctx);
    }
  }

  /**
   * 绘制图形
   */
  renderShape(ctx) {
    // 绘制圆角矩形
    const radius = 8;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(this.x + radius, this.y);
    ctx.lineTo(this.x + this.width - radius, this.y);
    ctx.quadraticCurveTo(this.x + this.width, this.y, this.x + this.width, this.y + radius);
    ctx.lineTo(this.x + this.width, this.y + this.height - radius);
    ctx.quadraticCurveTo(this.x + this.width, this.y + this.height, this.x + this.width - radius, this.y + this.height);
    ctx.lineTo(this.x + radius, this.y + this.height);
    ctx.quadraticCurveTo(this.x, this.y + this.height, this.x, this.y + this.height - radius);
    ctx.lineTo(this.x, this.y + radius);
    ctx.quadraticCurveTo(this.x, this.y, this.x + radius, this.y);
    ctx.fill();

    // 绘制高光效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(this.x + radius, this.y + 2);
    ctx.lineTo(this.x + this.width - radius, this.y + 2);
    ctx.quadraticCurveTo(this.x + this.width - 2, this.y + 2, this.x + this.width - 2, this.y + radius);
    ctx.lineTo(this.x + this.width - 2, this.y + this.height / 2);
    ctx.lineTo(this.x + 2, this.y + this.height / 2);
    ctx.lineTo(this.x + 2, this.y + radius);
    ctx.quadraticCurveTo(this.x + 2, this.y + 2, this.x + radius, this.y + 2);
    ctx.fill();
  }

  /**
   * 判断是否与其他精灵碰撞
   */
  isCollideWith(other) {
    const disX = Math.abs(this.x + this.width / 2 - other.x - other.width / 2);
    const disY = Math.abs(this.y + this.height / 2 - other.y - other.height / 2);
    return disX < (this.width + other.width) / 2 && disY < (this.height + other.height) / 2;
  }
}
