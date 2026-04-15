function getMuted() {
  try {
    return wx.getStorageSync('soundMuted') === true;
  } catch (e) {
    return false;
  }
}

function setMuted(v) {
  try {
    wx.setStorageSync('soundMuted', !!v);
  } catch (e) {}
}

/**
 * 音乐管理类
 */
export default class Music {
  constructor() {
    this.bgMusic = null;
    this.bgmPlaying = false;
    this._muted = getMuted();
  }

  get muted() {
    return this._muted;
  }

  set muted(v) {
    this._muted = !!v;
    setMuted(this._muted);
    if (this._muted && this.bgMusic) {
      this.bgMusic.pause();
      this.bgmPlaying = false;
    }
  }

  toggleMute() {
    this.muted = !this._muted;
    return this._muted;
  }

  playBgm() {
    try {
      if (this._muted) return;
      if (!this.bgmPlaying) {
        this.bgMusic = wx.createInnerAudioContext();
        this.bgMusic.src = 'audio/bgm.mp3';
        this.bgMusic.loop = true;
        this.bgMusic.play();
        this.bgmPlaying = true;
      }
    } catch (e) {
      console.error('Failed to play BGM:', e);
    }
  }

  stopBgm() {
    try {
      if (this.bgMusic) {
        this.bgMusic.stop();
        this.bgmPlaying = false;
      }
    } catch (e) {
      console.error('Failed to stop BGM:', e);
    }
  }

  playSound(name) {
    try {
      if (this._muted) return;
      const sound = wx.createInnerAudioContext();
      sound.src = `audio/${name}.mp3`;
      sound.play();
    } catch (e) {
      console.error('Failed to play sound:', e);
    }
  }

  /**
   * 播放攻击音效
   */
  playAttack() {
    this.playSound('attack');
  }

  /**
   * 播放死亡音效
   */
  playDeath() {
    this.playSound('death');
  }

  /**
   * 播放胜利音效
   */
  playVictory() {
    this.playSound('victory');
  }
}
