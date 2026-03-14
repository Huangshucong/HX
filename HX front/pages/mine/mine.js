const { userApi } = require('../../utils/request.js');

Page({
  data: {
    user: {
      id: 1,
      name: '用户',
      phone: '',
      avatar: null
    }
  },

  onLoad: function() {
    // 加载用户信息
    this.loadUserInfo();
    // 适配刘海屏
    this.adaptSafeArea();
  },

  onShow: function() {
    // 每次显示页面时检查登录状态并刷新用户信息
    this.checkLoginStatus();
    this.loadUserInfo();
  },

  // 适配刘海屏
  adaptSafeArea: function() {
    const systemInfo = wx.getSystemInfoSync();
    const safeArea = systemInfo.safeArea;
    const statusBarHeight = systemInfo.statusBarHeight;
    
    // 计算顶部安全区域高度
    const topPadding = safeArea.top || statusBarHeight + 20;
    
    // 设置顶部边距
    this.setData({
      topPadding: topPadding
    });
  },

  // 检查用户登录状态
  checkLoginStatus: function() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '../login/login'
      });
    }
  },

  // 加载用户信息
  loadUserInfo: function() {
    // 从本地存储获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ user: userInfo });
    } else {
      // 如果本地没有，从后端获取
      userApi.getUserInfo().then(res => {
        if (res.success && res.user) {
          this.setData({ user: res.user });
          wx.setStorageSync('userInfo', res.user);
        }
      }).catch(err => {
        console.error('获取用户信息失败:', err);
      });
    }
  },

  // 编辑用户信息
  editUserInfo: function() {
    // 显示操作菜单
    wx.showActionSheet({
      itemList: ['更换头像', '修改个人信息'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.changeAvatar();
            break;
          case 1:
            this.editProfile();
            break;
        }
      }
    });
  },

  // 更换头像
  changeAvatar: function() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths;
        // 这里可以上传图片到服务器，现在先直接使用本地路径
        const userInfo = this.data.user;
        userInfo.avatar = tempFilePaths[0];
        this.setData({ user: userInfo });
        // 保存到本地存储
        wx.setStorageSync('userInfo', userInfo);
        
        wx.showToast({
          title: '头像更新成功',
          icon: 'success'
        });
      }
    });
  },

  // 修改个人信息
  editProfile: function() {
    wx.navigateTo({
      url: '../edit-profile/edit-profile'
    });
  },

  // 跳转到订单列表
  goToOrderList: function(e) {
    const status = e.currentTarget.dataset.status;
    wx.navigateTo({
      url: `../order-list/order-list?status=${status}`
    });
  },

  // 跳转到购物车
  goToCart: function() {
    wx.navigateTo({
      url: '../cart/cart'
    });
  },

  // 跳转到产品评价
  goToProductReview: function() {
    // 跳转到订单列表，筛选已完成订单用于评价
    wx.navigateTo({
      url: '../order-list/order-list?status=completed&from=review'
    });
  },

  // 跳转到收货地址
  goToAddress: function() {
    wx.navigateTo({
      url: '/pages/address/address'
    });
  },

  // 退出登录
  logout: function() {
    // 清除登录状态
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('userId');
    wx.removeStorageSync('cart');
    
    // 跳转到登录页面
    wx.navigateTo({
      url: '../login/login'
    });
  }
});