/**
 * 动画类
 */
export default class Animation {
  constructor(img, frameWidth, frameHeight, totalFrames, speed) {
    this.img = img;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.totalFrames = totalFrames;
    this.speed = speed;
    this.currentFrame = 0;
    this.isPlaying = false;
    this.loop = false;
  }

  /**
   * 开始动画
   */
  play(loop = false) {
    this.isPlaying = true;
    this.loop = loop;
  }

  /**
   * 停止动画
   */
  stop() {
    this.isPlaying = false;
    this.currentFrame = 0;
  }

  /**
   * 更新动画
   */
  update() {
    if (!this.isPlaying) return;

    this.currentFrame += this.speed;
    if (this.currentFrame >= this.totalFrames) {
      if (this.loop) {
        this.currentFrame = 0;
      } else {
        this.stop();
      }
    }
  }

  /**
   * 渲染动画
   */
  render(ctx, x, y, width, height) {
    const frameIndex = Math.floor(this.currentFrame);
    ctx.drawImage(
      this.img,
      frameIndex * this.frameWidth,
      0,
      this.frameWidth,
      this.frameHeight,
      x,
      y,
      width,
      height
    );
  }
}
