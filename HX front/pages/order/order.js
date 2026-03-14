const { productApi, orderApi, addressApi } = require('../../utils/request.js');

Page({
  data: {
    orders: [],
    totalPrice: 0,
    shipping: {
      name: '',
      phone: '',
      address: ''
    },
    productId: null,
    isCartCheckout: false
  },

  onLoad: function(options) {
    const productId = options.productId;
    const quantity = options.quantity || 1;
    const cartItems = options.cartItems ? JSON.parse(decodeURIComponent(options.cartItems)) : null;
    
    // 检查用户登录状态
    this.checkLoginStatus();
    
    // 加载用户保存的收货地址
    this.loadSavedAddress();
    
    if (cartItems) {
      // 购物车结算
      this.setData({
        isCartCheckout: true,
        orders: cartItems,
        totalPrice: cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
      });
    } else if (productId) {
      // 单个商品购买
      this.loadOrderInfo(productId, quantity);
    }
  },

  // 加载用户保存的收货地址
  loadSavedAddress: function() {
    // 从API获取地址列表
    addressApi.getAddressList().then(res => {
      if (res.success && res.addresses && res.addresses.length > 0) {
        // 找到默认地址，如果没有默认地址则使用第一个地址
        let selectedAddress = res.addresses.find(addr => addr.isDefault === 1) || res.addresses[0];
        
        // 格式化地址为单行
        const fullAddress = selectedAddress.province + selectedAddress.city + selectedAddress.district + selectedAddress.detail;
        this.setData({
          shipping: {
            name: selectedAddress.name,
            phone: selectedAddress.phone,
            address: fullAddress,
            addressId: selectedAddress.id
          }
        });
      }
    }).catch(err => {
      console.error('获取地址失败:', err);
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

  // 加载订单信息
  loadOrderInfo: function(productId, quantity) {
    productApi.getProductDetail(productId).then(res => {
      if (res.success && res.product) {
        const product = res.product;
        const totalPrice = parseFloat(product.price) * parseInt(quantity);
        // 处理商品图片
        let image = `/images/productlist/${product.id}.jpg`;
        if (product.images && product.images.length > 0) {
          // 检查第一张图片是否是中文文件名
          const firstImage = product.images[0];
          if (firstImage && !firstImage.match(/[^\x00-\x7F]+\.jpg$/)) {
            image = firstImage;
          }
        } else if (product.image && product.image !== '#' && product.image !== '') {
          // 检查是否是中文文件名
          if (!product.image.match(/[^\x00-\x7F]+\.jpg$/)) {
            image = product.image;
          }
        }
        
        this.setData({
          productId: productId,
          orders: [{
            id: product.id,
            name: product.name,
            price: parseFloat(product.price),
            quantity: parseInt(quantity),
            image: image
          }],
          totalPrice: totalPrice
        });
      }
    }).catch(err => {
      console.error('加载订单信息失败:', err);
      // 使用默认数据
      const products = [
        { id: 1, name: '法兰绒面料', price: 199, image: '/images/productlist/1.jpg' },
        { id: 2, name: '德绒面料', price: 299, image: '/images/productlist/2.jpg' },
        { id: 3, name: '纯棉面料', price: 149, image: '/images/productlist/3.jpg' }
      ];
      const product = products.find(p => p.id == productId);
      if (product) {
        const totalPrice = product.price * parseInt(quantity);
        this.setData({
          productId: productId,
          orders: [{
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: parseInt(quantity),
            image: product.image || '/images/logo.jpg'
          }],
          totalPrice: totalPrice
        });
      }
    });
  },

  // 输入框事件处理
  bindNameInput: function(e) {
    this.setData({
      'shipping.name': e.detail.value
    });
  },

  bindPhoneInput: function(e) {
    this.setData({
      'shipping.phone': e.detail.value
    });
  },

  bindAddressInput: function(e) {
    this.setData({
      'shipping.address': e.detail.value
    });
  },

  // 提交订单
  submitOrder: function() {
    // 验证收货信息
    if (!this.data.shipping.name || !this.data.shipping.phone || !this.data.shipping.address) {
      wx.showToast({
        title: '请填写完整的收货信息',
        icon: 'none'
      });
      return;
    }

    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(this.data.shipping.phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      });
      return;
    }

    const userId = wx.getStorageSync('userId');
    
    // 创建多个订单（每个商品一个订单）
    const orderPromises = this.data.orders.map(item => {
      // 生成唯一的订单号
      const orderId = 'HX' + new Date().getTime() + Math.floor(Math.random() * 10000);
      
      return orderApi.createOrder({
        userId: userId,
        productId: item.id,
        quantity: item.quantity,
        price: item.price * item.quantity,
        status: '待付款',
        receiverName: this.data.shipping.name,
        receiverPhone: this.data.shipping.phone,
        receiverAddress: this.data.shipping.address
      });
    });
    
    wx.showLoading({ title: '提交订单中...' });
    
    Promise.all(orderPromises).then(results => {
      wx.hideLoading();
      
      // 清空购物车（如果是购物车结算）
      if (this.data.isCartCheckout) {
        wx.removeStorageSync('cart');
      }
      
      // 显示支付选项弹窗
      wx.showModal({
        title: '订单提交成功',
        content: '是否立即去支付？',
        confirmText: '去支付',
        cancelText: '暂不支付',
        success: (res) => {
          if (res.confirm) {
            // 点击去支付，跳转到个人信息界面进入订单列表
            wx.navigateTo({
              url: '../order-list/order-list'
            });
          } else if (res.cancel) {
            // 点击暂不支付，回到主页
            wx.switchTab({
              url: '../index/index'
            });
          }
        }
      });
    }).catch(err => {
      wx.hideLoading();
      console.error('提交订单失败:', err);
      wx.showToast({
        title: '订单提交失败',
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


});
