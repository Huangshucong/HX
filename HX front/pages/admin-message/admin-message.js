const { chatApi } = require('../../utils/request.js');

Page({
  data: {
    messages: [],
    topPadding: 0
  },

  onLoad: function() {
    this.adaptSafeArea();
    this.loadMessages();
  },

  onShow: function() {
    this.loadMessages();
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

  // 格式化时间
  formatTime: function(timeStr) {
    if (typeof timeStr === 'string' && timeStr.includes('T')) {
      return timeStr.replace('T', ' ').replace(/\.\d{3}Z$/, '');
    }
    return timeStr;
  },

  // 加载消息列表
  loadMessages: function() {
    wx.showLoading({
      title: '加载中...'
    });

    chatApi.getMessageList().then(res => {
      wx.hideLoading();
      
      if (res.success && res.messages) {
        const messages = res.messages.map(msg => ({
          ...msg,
          createdAt: this.formatTime(msg.createdAt)
        }));
        this.setData({
          messages: messages
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('加载消息列表失败:', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    });
  },

  // 查看消息详情
  viewMessage: function(e) {
    const messageId = e.currentTarget.dataset.id;
    const userId = e.currentTarget.dataset.userid;
    const userName = e.currentTarget.dataset.username;
    
    // 标记为已读
    chatApi.markAsRead(messageId).then(res => {
      if (res.success) {
        // 重新加载消息列表
        this.loadMessages();
      }
    }).catch(err => {
      console.error('标记已读失败:', err);
    });
  },

  // 回复消息
  replyMessage: function(e) {
    const messageId = e.currentTarget.dataset.id;
    const userId = e.currentTarget.dataset.userid;
    const userName = e.currentTarget.dataset.username;
    
    wx.showModal({
      title: '回复消息',
      editable: true,
      placeholderText: '请输入回复内容...',
      success: (res) => {
        if (res.confirm && res.content) {
          wx.showLoading({
            title: '发送中...'
          });

          // 发送管理员回复
          chatApi.addMessage({
            userId: userId,
            userName: userName,
            content: res.content,
            type: 'admin'
          }).then(res => {
            wx.hideLoading();
            
            if (res.success) {
              wx.showToast({
                title: '回复成功',
                icon: 'success'
              });
              
              // 标记原消息为已读
              chatApi.markAsRead(messageId).then(res => {
                // 重新加载消息列表
                setTimeout(() => {
                  this.loadMessages();
                }, 1500);
              });
            } else {
              wx.showToast({
                title: res.error || '发送失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('发送回复失败:', err);
            wx.showToast({
              title: '发送失败',
              icon: 'none'
            });
          });
        }
      }
    });
  },

  // 删除消息
  deleteMessage: function(e) {
    const messageId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条消息吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '删除中...'
          });

          chatApi.deleteMessage(messageId).then(res => {
            wx.hideLoading();
            
            if (res.success) {
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
              
              // 重新加载消息列表
              setTimeout(() => {
                this.loadMessages();
              }, 1500);
            } else {
              wx.showToast({
                title: res.error || '删除失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('删除消息失败:', err);
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          });
        }
      }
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
          wx.removeStorageSync('adminAccount');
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
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  }
});