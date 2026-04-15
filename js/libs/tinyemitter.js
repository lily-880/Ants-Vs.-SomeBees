/**
 * 简单的事件发射器
 */
export default class EventEmitter {
  constructor() {
    this.events = {};
  }

  /**
   * 注册事件监听器
   */
  on(event, listener) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  /**
   * 触发事件
   */
  emit(event, ...args) {
    if (this.events[event]) {
      this.events[event].forEach(listener => {
        listener.apply(this, args);
      });
    }
  }

  /**
   * 移除事件监听器
   */
  off(event, listener) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(l => l !== listener);
    }
  }
}
