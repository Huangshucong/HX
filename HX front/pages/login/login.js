const { userApi } = require('../../utils/request.js');

Page({
  data: {
    username: '',
    phone: ''
  },

  onUsernameInput: function(e) {
    this.setData({
      username: e.detail.value
    });
  },

  onPhoneInput: function(e) {
    this.setData({
      phone: e.detail.value
    });
  },

  login: function() {
    const username = this.data.username;
    const phone = this.data.phone;
    
    if (!username) {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }
    
    if (!phone) {
      wx.showToast({
        title: '请输入手机号',
        icon: 'none'
      });
      return;
    }

    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      });
      return;
    }

    // 调用后端登录接口
    userApi.login({ phone: phone }).then(res => {
      if (res.success) {
        // 清除上一个用户的本地缓存
        wx.removeStorageSync('addresses');
        wx.removeStorageSync('selectedAddress');
        
        // 存储登录信息
        wx.setStorageSync('token', res.token);
        wx.setStorageSync('userInfo', res.user);
        wx.setStorageSync('userId', res.user.id);

        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });

        // 登录成功后返回上一页或跳转到首页
        setTimeout(() => {
          wx.switchTab({
            url: '../index/index'
          });
        }, 1500);
      } else {
        wx.showToast({
          title: res.error || '登录失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('登录失败:', err);
      // 模拟登录成功（开发阶段使用）
      const mockUser = {
        id: 1,
        name: username,
        phone: phone,
        avatar: null
      };
      const mockToken = 'mock-token-' + Date.now();
      
      // 清除上一个用户的本地缓存
      wx.removeStorageSync('addresses');
      wx.removeStorageSync('selectedAddress');
      
      wx.setStorageSync('token', mockToken);
      wx.setStorageSync('userInfo', mockUser);
      wx.setStorageSync('userId', mockUser.id);

      wx.showToast({
        title: '登录成功（模拟）',
        icon: 'success'
      });

      setTimeout(() => {
        wx.switchTab({
          url: '../index/index'
        });
      }, 1500);
    });
  },

  // 跳转到管理员登录
  goToAdminLogin: function() {
    wx.navigateTo({
      url: '../admin-login/admin-login'
    });
  },

  // 跳转到用户协议
  goToUserAgreement: function() {
    wx.navigateTo({
      url: '../user-agreement/user-agreement'
    });
  },

  // 跳转到隐私政策
  goToPrivacyPolicy: function() {
    wx.navigateTo({
      url: '../privacy-policy/privacy-policy'
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack({
      delta: 1
    });
  }
});