Page({
  data: {
    account: '',
    password: '',
    showPassword: false,
    topPadding: 0
  },

  onLoad: function() {
    this.adaptSafeArea();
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

  // 输入账号
  onAccountInput: function(e) {
    this.setData({
      account: e.detail.value
    });
  },

  // 输入密码
  onPasswordInput: function(e) {
    this.setData({
      password: e.detail.value
    });
  },

  // 切换密码显示
  togglePassword: function() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  // 登录
  login: function() {
    const account = this.data.account.trim();
    const password = this.data.password.trim();

    if (!account) {
      wx.showToast({
        title: '请输入管理员账号',
        icon: 'none'
      });
      return;
    }

    if (!password) {
      wx.showToast({
        title: '请输入管理员密码',
        icon: 'none'
      });
      return;
    }

    // 管理员账号密码验证（实际项目中应该调用后端接口验证）
    const ADMIN_ACCOUNT = 'admin';
    const ADMIN_PASSWORD = 'admin123';
    
    if (account === ADMIN_ACCOUNT && password === ADMIN_PASSWORD) {
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });
      
      // 保存管理员登录状态
      wx.setStorageSync('isAdmin', true);
      wx.setStorageSync('adminAccount', account);
      
      // 跳转到管理员主页
      setTimeout(() => {
        wx.redirectTo({
          url: '../admin-home/admin-home'
        });
      }, 1500);
    } else {
      wx.showToast({
        title: '账号或密码错误',
        icon: 'none'
      });
    }
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  }
});