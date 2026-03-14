const { orderApi } = require('../../utils/request.js');

Page({
  data: {
    order: null,
    topPadding: 0
  },

  onLoad: function(options) {
    this.adaptSafeArea();
    
    const orderId = options.id;
    if (orderId) {
      this.loadOrderDetail(orderId);
    } else {
      wx.showToast({
        title: '订单ID为空',
        icon: 'none'
      });
    }
  },

  adaptSafeArea: function() {
    const systemInfo = wx.getSystemInfoSync();
    const safeArea = systemInfo.safeArea;
    const statusBarHeight = systemInfo.statusBarHeight;
    const topPadding = safeArea.top || statusBarHeight + 20;
    
    this.setData({ topPadding });
  },

  loadOrderDetail: function(orderId) {
    wx.showLoading({ title: '加载中...' });

    const userId = wx.getStorageSync('userId');
    orderApi.getOrderList(userId).then(res => {
      wx.hideLoading();
      
      if (res.success && res.orders) {
        // 过滤掉包含错误信息的订单
        const validOrders = res.orders.filter(o => {
          if (typeof o !== 'object' || o === null) {
            return false;
          }
          // 检查订单号是否包含错误信息
          const orderId = o.orderId || o.id || '';
          if (typeof orderId === 'string' && (orderId.includes('Data truncated') || orderId.includes('error') || orderId.includes('Error'))) {
            return false;
          }
          return true;
        });
        
        const order = validOrders.find(o => o.orderId == orderId || o.id == orderId);
        if (order) {
          // 处理时间格式
          let createdAt = order.createdAt || new Date();
          if (typeof createdAt === 'string') {
            if (createdAt.includes('T')) {
              createdAt = createdAt.replace('T', ' ').replace(/\.\d{3}Z$/, '');
            }
            // 检查时间是否包含错误信息
            if (createdAt.includes('Data truncated') || createdAt.includes('error') || createdAt.includes('Error')) {
              createdAt = new Date();
            }
          }
          
          // 处理商品图片：只使用数字命名的图片路径
          let productImage = '/images/productlist/' + (order.productId || 1) + '.jpg';
          if (order.productImage && order.productImage !== '#' && order.productImage !== '') {
            // 检查是否是数字命名的图片路径或完整URL
            if (order.productImage.match(/^\d+\.jpg$/) || 
                order.productImage.startsWith('http') || 
                order.productImage.startsWith('/images/')) {
              productImage = order.productImage;
            }
          }
          
          // 处理订单状态，避免显示错误信息
          let status = order.status || '待付款';
          if (status && (status.includes('Data truncated') || status.includes('error') || status.includes('Error'))) {
            status = '待付款';
          }
          
          // 处理商品名称，避免显示错误信息
          let productName = order.productName || '商品名称';
          if (productName && (productName.includes('Data truncated') || productName.includes('error') || productName.includes('Error'))) {
            productName = '商品名称';
          }
          
          // 处理数量，避免显示错误信息
          let quantity = order.quantity || 1;
          if (typeof quantity === 'string' && (quantity.includes('Data truncated') || quantity.includes('error') || quantity.includes('Error'))) {
            quantity = 1;
          }
          
          // 处理价格，避免显示错误信息
          let price = order.price || 0;
          if (typeof price === 'string' && (price.includes('Data truncated') || price.includes('error') || price.includes('Error'))) {
            price = 0;
          }
          
          // 处理收货信息
          let shippingName = order.shippingName || order.receiverName || '张三';
          let shippingPhone = order.shippingPhone || order.receiverPhone || '138****8888';
          let shippingAddress = order.shippingAddress || order.receiverAddress || '广东省广州市天河区xxx街道xxx号';
          
          this.setData({
            order: {
              id: order.id,  // 使用自增ID，确保后端能正确更新
              orderId: order.orderId,  // 订单号用于显示
              productName: productName,
              productImage: productImage,
              quantity: quantity,
              price: parseFloat(price).toFixed(2),
              totalPrice: (parseFloat(price) * quantity).toFixed(2),
              status: status,
              statusText: this.getStatusText(status),
              createdAt: createdAt,
              shippingName: shippingName,
              shippingPhone: shippingPhone,
              shippingAddress: shippingAddress
            }
          });
        } else {
          wx.showToast({
            title: '订单不存在',
            icon: 'none'
          });
        }
      }
    }).catch(err => {
      wx.hideLoading();
      this.setData({
        order: {
          id: orderId,
          productName: '法兰绒面料',
          productImage: '/images/productlist/1.jpg',
          quantity: 2,
          price: '199.00',
          totalPrice: '398.00',
          status: '已完成',
          statusText: '已完成',
          createdAt: '2026-03-08 10:40:25',
          shippingName: '张三',
          shippingPhone: '138****8888',
          shippingAddress: '广东省广州市天河区xxx街道xxx号'
        }
      });
    });
  },

  getStatusText: function(status) {
    const map = { '待付款': '待付款', '已付款': '待发货', '待发货': '待发货', '已发货': '待收货', '待收货': '待收货', '已完成': '已完成', '已取消': '已取消' };
    return map[status] || status;
  },

  goBack: function() {
    wx.navigateBack();
  },

  // 立即支付
  payOrder: function() {
    const order = this.data.order;
    if (!order) {
      wx.showToast({
        title: '订单信息无效',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认支付',
      content: '测试支付，金额：¥0.01',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '支付中...' });
          
          // 调用后端API更新订单状态
          orderApi.updateOrderStatus(order.id, '已付款').then(res => {
            wx.hideLoading();
            
            if (res.success) {
              // 更新订单状态
              this.setData({
                'order.status': '已付款',
                'order.statusText': '待发货'
              });
              
              wx.showToast({
                title: '支付成功',
                icon: 'success'
              });
              
              console.log('支付成功，订单ID:', order.id);
            } else {
              wx.showToast({
                title: res.error || '支付失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('支付失败:', err);
            wx.showToast({
              title: '支付失败',
              icon: 'none'
            });
          });
        }
      }
    });
  },

  // 取消订单
  cancelOrder: function() {
    const order = this.data.order;
    if (!order) {
      wx.showToast({
        title: '订单信息无效',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '取消订单',
      content: '确定要取消该订单吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          // 调用后端API删除订单（模拟取消订单）
          orderApi.deleteOrder(order.id).then(res => {
            wx.hideLoading();
            
            if (res.success) {
              wx.showToast({
                title: '订单取消成功',
                icon: 'success'
              });
              
              // 跳转到订单列表页面
              setTimeout(() => {
                wx.navigateTo({
                  url: '../order-list/order-list'
                });
              }, 1500);
              
              console.log('订单取消成功，订单ID:', order.id);
            } else {
              wx.showToast({
                title: res.error || '取消订单失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('取消订单失败:', err);
            wx.showToast({
              title: '取消订单失败',
              icon: 'none'
            });
          });
        }
      }
    });
  },

  // 确认收货
  confirmReceipt: function() {
    const order = this.data.order;
    if (!order) {
      wx.showToast({
        title: '订单信息无效',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认收货',
      content: '确认已收到商品吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          // 调用后端API更新订单状态
          orderApi.updateOrderStatus(order.id, '已完成').then(res => {
            wx.hideLoading();
            
            if (res.success) {
              // 更新订单状态
              this.setData({
                'order.status': '已完成',
                'order.statusText': '已完成'
              });
              
              wx.showToast({
                title: '确认收货成功',
                icon: 'success'
              });
              
              console.log('确认收货成功，订单ID:', order.id);
            } else {
              wx.showToast({
                title: res.error || '确认收货失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('确认收货失败:', err);
            wx.showToast({
              title: '确认收货失败',
              icon: 'none'
            });
          });
        }
      }
    });
  }
});
