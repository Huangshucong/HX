const { chatApi } = require('../../utils/request.js');

Page({
  data: {
    messages: [
      { id: 1, type: 'system', content: '您好，欢迎咨询鸿兴纺织客服，有什么可以帮助您的？', time: '10:00' }
    ],
    inputValue: ''
  },

  onLoad: function(options) {
    // 适配刘海屏
    this.adaptSafeArea();
    this.data.productId = options.productId;
  },

  onShow: function() {
    // 每次显示页面时检查登录状态
    this.checkLoginStatus();
    // 如果有商品ID，自动发送商品信息
    if (this.data.productId) {
      this.sendMessage('我想咨询关于商品ID为' + this.data.productId + '的产品');
      this.data.productId = null; // 清空，避免重复发送
    }
    // 加载历史消息
    this.loadUserMessages();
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

  checkLoginStatus: function() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '../login/login'
      });
    }
  },

  // 加载用户消息
  loadUserMessages: function() {
    const userId = wx.getStorageSync('userId');
    if (!userId) return;

    chatApi.getUserMessages(userId).then(res => {
      if (res.success && res.messages) {
        const messages = res.messages.map(msg => ({
          id: msg.id,
          type: msg.type === 'admin' ? 'system' : 'user',
          content: msg.content,
          time: new Date(msg.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }));
        
        this.setData({
          messages: messages
        });
      }
    }).catch(err => {
      console.error('加载用户消息失败:', err);
    });
  },

  onInput: function(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },

  sendMessage: function(content) {
    // 如果 content 是事件对象，则使用 inputValue
    const message = (typeof content === 'string' && content) ? content : this.data.inputValue;
    if (!message || typeof message !== 'string') return;

    // 获取当前时间
    const now = new Date();
    const time = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

    // 添加用户消息到界面
    const newMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      time: time
    };

    this.setData({
      messages: [...this.data.messages, newMessage],
      inputValue: ''
    });

    // 保存消息到数据库
    const userId = wx.getStorageSync('userId');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (userId && userInfo) {
      chatApi.addMessage({
        userId: userId,
        userName: userInfo.username || userInfo.phone || '匿名用户',
        content: message,
        type: 'user'
      }).then(res => {
        if (res.success) {
          console.log('消息保存成功');
        }
      }).catch(err => {
        console.error('保存消息失败:', err);
      });
    }
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack({
      delta: 1
    });
  },

  // 查看订单
  viewOrder: function() {
    wx.navigateTo({
      url: '../order-list/order-list'
    });
  }
});
