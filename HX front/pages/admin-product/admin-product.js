const { productApi } = require('../../utils/request.js');

Page({
  data: {
    products: [],
    topPadding: 0
  },

  onLoad: function() {
    this.adaptSafeArea();
    this.loadProducts();
  },

  onShow: function() {
    this.loadProducts();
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

  // 加载商品列表
  loadProducts: function() {
    wx.showLoading({
      title: '加载中...'
    });

    productApi.getProductList().then(res => {
      wx.hideLoading();
      
      if (res.success && res.products) {
        this.setData({
          products: res.products
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('加载商品列表失败:', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    });
  },

  // 添加商品
  addProduct: function() {
    wx.showToast({
      title: '请在数据库中添加商品',
      icon: 'none',
      duration: 2000
    });
  },

  // 编辑商品
  editProduct: function(e) {
    const productId = e.currentTarget.dataset.id;
    wx.showToast({
      title: '请在数据库中编辑商品',
      icon: 'none',
      duration: 2000
    });
  },

  // 删除商品
  deleteProduct: function(e) {
    const productId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个商品吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '删除中...'
          });

          productApi.deleteProduct(productId).then(res => {
            wx.hideLoading();
            
            if (res.success) {
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
              
              // 重新加载商品列表
              setTimeout(() => {
                this.loadProducts();
              }, 1500);
            } else {
              wx.showToast({
                title: res.error || '删除失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('删除商品失败:', err);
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