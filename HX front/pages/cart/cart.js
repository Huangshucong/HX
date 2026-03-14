const { orderApi, addressApi } = require('../../utils/request.js');

Page({
  data: {
    cartItems: [],
    totalPrice: 0,
    totalQuantity: 0,
    topPadding: 0
  },

  onLoad: function() {
    // 计算顶部安全区域
    this.setTopPadding();
  },

  // 计算顶部安全区域
  setTopPadding: function() {
    const that = this;
    wx.getSystemInfo({
      success: function(res) {
        if (res.screenHeight > res.windowHeight) {
          // 有安全区域
          that.setData({
            topPadding: 44 // 适配 iPhone X 等机型
          });
        }
      }
    });
  },

  onShow: function() {
    // 每次显示页面时检查登录状态并加载购物车数据
    this.checkLoginStatus();
    this.loadCart();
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

  // 加载购物车数据
  loadCart: function() {
    let cart = wx.getStorageSync('cart') || [];
    
    // 处理购物车中商品的图片路径
    cart = cart.map(item => {
      let image = item.image;
      // 检查是否包含中文（非ASCII字符）
      if (image && image.match(/[^\x00-\x7F]+/)) {
        // 如果是中文文件名，使用数字路径
        image = `/images/productlist/${item.id}.jpg`;
      }
      return {
        ...item,
        image: image
      };
    });
    
    this.setData({ cartItems: cart });
    this.calculateTotal();
  },

  // 计算总价和总数量
  calculateTotal: function() {
    const totalPrice = this.data.cartItems.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
    
    const totalQuantity = this.data.cartItems.reduce((total, item) => {
      return total + item.quantity;
    }, 0);
    
    this.setData({
      totalPrice: totalPrice.toFixed(2),
      totalQuantity: totalQuantity
    });
  },

  // 减少数量
  decreaseQuantity: function(e) {
    const id = e.currentTarget.dataset.id;
    let cart = wx.getStorageSync('cart') || [];
    
    const item = cart.find(item => item.id === id);
    if (item && item.quantity > 1) {
      item.quantity--;
      wx.setStorageSync('cart', cart);
      this.loadCart();
    }
  },

  // 增加数量
  increaseQuantity: function(e) {
    const id = e.currentTarget.dataset.id;
    let cart = wx.getStorageSync('cart') || [];
    
    const item = cart.find(item => item.id === id);
    if (item && item.quantity < item.stock) {
      item.quantity++;
      wx.setStorageSync('cart', cart);
      this.loadCart();
    } else if (item && item.quantity >= item.stock) {
      wx.showToast({
        title: '已达到库存上限',
        icon: 'none'
      });
    }
  },

  // 删除商品
  deleteItem: function(e) {
    const id = e.currentTarget.dataset.id;
    let cart = wx.getStorageSync('cart') || [];
    
    cart = cart.filter(item => item.id !== id);
    wx.setStorageSync('cart', cart);
    this.loadCart();
    
    wx.showToast({
      title: '已删除商品',
      icon: 'success',
      duration: 1000
    });
  },

  // 清空购物车
  clearCart: function() {
    if (this.data.cartItems.length === 0) {
      wx.showToast({
        title: '购物车已为空',
        icon: 'none'
      });
      return;
    }
    
    wx.showModal({
      title: '确认清空',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('cart');
          this.loadCart();
          wx.showToast({
            title: '购物车已清空',
            icon: 'success'
          });
        }
      }
    });
  },

  // 结算
  checkout: function() {
    if (this.data.cartItems.length === 0) {
      wx.showToast({
        title: '购物车为空',
        icon: 'none'
      });
      return;
    }
    
    // 从API获取地址列表
    addressApi.getAddressList().then(res => {
      if (res.success && res.addresses && res.addresses.length > 0) {
        // 找到默认地址，如果没有默认地址则使用第一个地址
        let selectedAddress = res.addresses.find(addr => addr.isDefault === 1) || res.addresses[0];
        
        // 跳转到订单页面，传递购物车商品和地址
        wx.navigateTo({
          url: '../order/order?cartItems=' + encodeURIComponent(JSON.stringify(this.data.cartItems)) + '&addressId=' + selectedAddress.id
        });
      } else {
        // 没有地址，提示添加
        wx.showModal({
          title: '提示',
          content: '请先添加收货地址',
          success: (modalRes) => {
            if (modalRes.confirm) {
              wx.navigateTo({
                url: '../address/address'
              });
            }
          }
        });
      }
    }).catch(err => {
      console.error('获取地址失败:', err);
      wx.showToast({
        title: '获取地址失败',
        icon: 'none'
      });
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack({
      delta: 1
    });
  },

  // 跳转到商品页面
  goToProduct: function() {
    wx.switchTab({
      url: '../product/product'
    });
  }
});
