Page({
  data: {
    topPadding: 0
  },

  onLoad: function() {
    // 适配刘海屏
    this.adaptSafeArea();
  },

  // 适配安全区域
  adaptSafeArea: function() {
    const res = wx.getSystemInfoSync();
    const topPadding = res.statusBarHeight + 20;
    this.setData({ topPadding });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack({
      delta: 1
    });
  }
});