const { productApi, buyerShowApi, chatApi } = require('../../utils/request.js');

Page({
  data: {
    productCount: 0,
    buyerShowCount: 0,
    messageCount: 0,
    unreadCount: 0,
    topPadding: 0
  },

  onLoad: function() {
    this.adaptSafeArea();
    this.checkAdminStatus();
    this.loadStats();
  },

  onShow: function() {
    this.loadStats();
  },

  // 适配刘海屏
  adaptSafeArea: function() {
    const systemInfo = wx.getSystemInfoSync();
    const safeArea = systemInfo.safeArea;
    const statusBarHeight = systemInfo.statusBarHeight;
    const topPadding = safeArea.top || statusBarHeight + 20;
    
    this.setData({
      topPadding: topPadding
    });
  },

  // 检查管理员状态
  checkAdminStatus: function() {
    const isAdmin = wx.getStorageSync('isAdmin');
    if (!isAdmin) {
      wx.redirectTo({
        url: '../admin-login/admin-login'
      });
    }
  },

  // 加载统计数据
  loadStats: function() {
    // 加载商品数量
    productApi.getProductList().then(res => {
      if (res.success && res.products) {
        this.setData({
          productCount: res.products.length
        });
      }
    }).catch(err => {
      console.error('加载商品统计失败:', err);
    });

    // 加载买家秀数量
    buyerShowApi.getBuyerShowList().then(res => {
      if (res.success && res.buyerShows) {
        this.setData({
          buyerShowCount: res.buyerShows.length
        });
      }
    }).catch(err => {
      console.error('加载买家秀统计失败:', err);
    });

    // 加载消息数量
    chatApi.getMessageList().then(res => {
      if (res.success && res.messages) {
        const messages = res.messages;
        const unreadCount = messages.filter(msg => !msg.isRead && msg.type === 'user').length;
        this.setData({
          messageCount: messages.length,
          unreadCount: unreadCount
        });
      }
    }).catch(err => {
      console.error('加载消息统计失败:', err);
    });
  },

  // 跳转到订单管理
  goToOrderManage: function() {
    wx.navigateTo({
      url: '../admin-order/admin-order'
    });
  },

  // 跳转到商品管理
  goToProductManage: function() {
    wx.navigateTo({
      url: '../admin-product/admin-product'
    });
  },

  // 跳转到买家秀管理
  goToBuyerShowManage: function() {
    wx.navigateTo({
      url: '../admin-buyer-show/admin-buyer-show'
    });
  },

  // 跳转到消息管理
  goToMessageManage: function() {
    wx.navigateTo({
      url: '../admin-message/admin-message'
    });
  },

  // 退出登录
  logout: function() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出管理员登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('isAdmin');
          wx.showToast({
            title: '已退出',
            icon: 'success'
          });
          setTimeout(() => {
            wx.redirectTo({
              url: '../login/login'
            });
          }, 1500);
        }
      }
    });
  }
});