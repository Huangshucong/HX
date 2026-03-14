const { buyerShowApi } = require('../../utils/request.js');

Page({
  data: {
    buyerShows: [],
    topPadding: 0
  },

  onLoad: function() {
    this.adaptSafeArea();
    this.loadBuyerShows();
  },

  onShow: function() {
    this.loadBuyerShows();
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

  // 加载买家秀列表
  loadBuyerShows: function() {
    wx.showLoading({
      title: '加载中...'
    });

    buyerShowApi.getBuyerShowList().then(res => {
      wx.hideLoading();
      
      if (res.success && res.buyerShows) {
        const buyerShows = res.buyerShows.map(show => {
          // 处理图片路径，避免中文编码问题
          let imageUrl = show.images;
          if (imageUrl && imageUrl !== '#') {
            // 如果是相对路径，添加服务器地址
            if (imageUrl.startsWith('/uploads/')) {
              imageUrl = 'http://127.0.0.1:3000' + imageUrl;
            }
            // 如果包含中文，使用商品ID对应的本地图片
            if (imageUrl.match(/[^\x00-\x7F]+/)) {
              imageUrl = `/images/productlist/${show.productId || 1}.jpg`;
            }
          }
          return {
            ...show,
            images: imageUrl,
            createdAt: this.formatTime(show.createdAt)
          };
        });
        this.setData({
          buyerShows: buyerShows
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('加载买家秀列表失败:', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    });
  },

  // 删除买家秀
  deleteBuyerShow: function(e) {
    const showId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条买家秀吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '删除中...'
          });

          buyerShowApi.deleteBuyerShow(showId).then(res => {
            wx.hideLoading();
            
            if (res.success) {
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
              
              // 重新加载买家秀列表
              setTimeout(() => {
                this.loadBuyerShows();
              }, 1500);
            } else {
              wx.showToast({
                title: res.error || '删除失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('删除买家秀失败:', err);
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