/**
 * Canvas初始化
 */
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

// 设置Canvas尺寸
const sysInfo = wx.getSystemInfoSync();
const width = sysInfo.windowWidth;
const height = sysInfo.windowHeight;

canvas.width = width;
canvas.height = height;

// 暴露全局变量
globalThis.canvas = canvas;
globalThis.ctx = ctx;
globalThis.screenWidth = width;
globalThis.screenHeight = height;

// 获取微信胶囊按钮位置，用于避开暂停键重叠
try {
  const menuRect = wx.getMenuButtonBoundingClientRect();
  globalThis.menuButtonRect = menuRect;
} catch (e) {
  globalThis.menuButtonRect = null;
}
