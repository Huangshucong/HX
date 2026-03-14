// app.js
App({
  onLaunch: function() {
    // 检查用户登录状态
    const token = wx.getStorageSync('token');
  },

  onShow: function(options) {
  },

  onHide: function() {
  },

  onError: function(msg) {
  },

  globalData: {
    userInfo: null
  }
});
