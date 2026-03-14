const { userApi } = require('../../utils/request.js');

Page({
  data: {
    user: {
      id: 1,
      name: '',
      phone: '',
      avatar: null
    }
  },

  onLoad: function() {
    // 适配刘海屏
    this.adaptSafeArea();
    // 加载用户信息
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

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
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
      }
    });
  },

  // 输入用户名
  onNameInput: function(e) {
    const userInfo = this.data.user;
    userInfo.name = e.detail.value;
    this.setData({ user: userInfo });
  },

  // 输入手机号
  onPhoneInput: function(e) {
    const userInfo = this.data.user;
    userInfo.phone = e.detail.value;
    this.setData({ user: userInfo });
  },

  // 保存修改
  saveProfile: function() {
    const userInfo = this.data.user;
    
    // 验证输入
    if (!userInfo.name) {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }
    
    if (!userInfo.phone) {
      wx.showToast({
        title: '请输入手机号',
        icon: 'none'
      });
      return;
    }
    
    if (!/^1[3-9]\d{9}$/.test(userInfo.phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }
    
    // 保存到本地存储
    wx.setStorageSync('userInfo', userInfo);
    
    // 调用后端API更新用户信息（开发阶段暂时注释）
    /*
    userApi.updateUserInfo(userInfo).then(res => {
      if (res.success) {
        wx.showToast({
          title: '个人信息更新成功',
          icon: 'success'
        });
        
        // 返回上一页
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({
          title: '更新失败，请重试',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('更新个人信息失败:', err);
      wx.showToast({
        title: '网络错误，请重试',
        icon: 'none'
      });
    });
    */
    
    // 开发阶段直接成功
    wx.showToast({
      title: '个人信息更新成功',
      icon: 'success'
    });
    
    // 返回上一页
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  }
});
