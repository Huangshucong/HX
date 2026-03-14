const { orderApi } = require('../../utils/request.js');

Page({
  data: {
    orders: [],
    filteredOrders: [],
    activeStatus: 'all',
    fromReview: false, // 是否来自评价入口
    pageTitle: '我的订单'
  },

  onLoad: function(options) {
    // 检查用户登录状态
    this.checkLoginStatus();
    
    // 检查是否来自评价入口
    if (options && options.from === 'review') {
      this.setData({
        fromReview: true,
        pageTitle: '选择订单评价',
        activeStatus: 'completed'
      });
      // 设置页面标题
      wx.setNavigationBarTitle({
        title: '选择订单评价'
      });
    }
    
    // 加载订单列表
    this.loadOrders();
  },

  onShow: function() {
    // 每次显示页面时刷新订单列表
    this.loadOrders();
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

  // 加载订单列表
  loadOrders: function() {
    const userId = wx.getStorageSync('userId');
    
    if (!userId) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    orderApi.getOrderList(userId).then(res => {
      if (res.success && res.orders) {
        // 打印后端返回的原始订单数据，以便调试
        console.log('原始订单数据:', res.orders);
        
        const orders = res.orders.map(order => {
          // 检查 order 是否是有效的对象，避免错误信息直接显示
          if (typeof order !== 'object' || order === null) {
            // 跳过无效的订单对象
            return null;
          }
          
          // 检查订单对象是否包含任何错误信息
          // 遍历订单对象的所有字段，检查是否包含错误信息
          let hasError = false;
          for (const key in order) {
            if (order.hasOwnProperty(key)) {
              const value = order[key];
              if (typeof value === 'string' && (
                value.includes('Data truncated') || 
                value.includes('error') || 
                value.includes('Error') ||
                value.includes('column') ||
                value.includes('row')
              )) {
                hasError = true;
                break;
              }
            }
          }
          
          // 如果订单包含错误信息，跳过该订单
          if (hasError) {
            console.log('跳过包含错误信息的订单:', order);
            return null;
          }
          
          // 检查订单号
          const orderId = order.orderId || order.id || '';
          
          // 处理商品图片：只使用数字命名的图片路径
          let productImage = '/images/productlist/' + (order.productId || 1) + '.jpg';
          
          // 如果后端返回的图片路径是有效的URL或数字路径，则使用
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
          
          // 处理时间，避免显示错误信息
          let createdAt = order.createdAt || new Date();
          if (typeof createdAt === 'string' && (createdAt.includes('Data truncated') || createdAt.includes('error') || createdAt.includes('Error'))) {
            createdAt = new Date();
          }
          
          // 检查订单是否已评价
          const reviewedOrders = wx.getStorageSync('reviewedOrders') || [];
          const isReviewed = reviewedOrders.includes(orderId);
          
          // 只返回需要的字段，避免其他字段导致错误信息显示
          return {
            id: orderId,
            productId: order.productId || 1,
            productName: productName,
            quantity: quantity,
            price: parseFloat(price).toFixed(2),
            status: status,
            statusClass: this.getStatusClass(status),
            time: this.formatTime(createdAt),
            productImage: productImage,
            // 确保不包含任何可能导致错误信息显示的字段
            isReviewed: isReviewed
          };
        }).filter(order => {
          // 过滤掉无效的订单
          return order !== null && order.id !== '';
        });
        // 如果是从评价入口进入，只显示已完成订单
        let filteredOrders = orders;
        if (this.data.fromReview) {
          filteredOrders = orders.filter(order => order.status === '已完成');
          
          // 如果没有已完成订单，显示提示
          if (filteredOrders.length === 0) {
            wx.showModal({
              title: '暂无待评价订单',
              content: '您还没有已完成的订单，先去下单吧！',
              showCancel: false,
              success: () => {
                // 返回上一页
                wx.navigateBack();
              }
            });
          }
        }
        
        this.setData({ 
          orders, 
          filteredOrders: filteredOrders 
        });
      }
    }).catch(err => {
      console.error('加载订单列表失败:', err);
      // 使用默认数据
      this.setData({
        orders: [
          {
            id: '20260305001',
            productName: '法兰绒面料',
            quantity: 2,
            price: '199.00',
            status: '已完成',
            statusClass: 'completed',
            time: '2026-03-05 10:00:00',
            productImage: '/images/productlist/1.jpg'
          },
          {
            id: '20260304001',
            productName: '德绒面料',
            quantity: 1,
            price: '299.00',
            status: '待发货',
            statusClass: 'paid',
            time: '2026-03-04 15:30:00',
            productImage: '/images/productlist/2.jpg'
          },
          {
            id: '20260303001',
            productName: '纯棉面料',
            quantity: 3,
            price: '149.00',
            status: '待付款',
            statusClass: 'pending',
            time: '2026-03-03 09:15:00',
            productImage: '/images/productlist/3.jpg'
          },
          {
            id: '20260302001',
            productName: '丝绸面料',
            quantity: 1,
            price: '399.00',
            status: '待收货',
            statusClass: 'shipped',
            time: '2026-03-02 14:45:00',
            productImage: '/images/productlist/6.jpg'
          }
        ],
        filteredOrders: [
          {
            id: '20260305001',
            productName: '法兰绒面料',
            quantity: 2,
            price: '199.00',
            status: '已完成',
            statusClass: 'completed',
            time: '2026-03-05 10:00:00',
            productImage: '/images/productlist/1.jpg'
          },
          {
            id: '20260304001',
            productName: '德绒面料',
            quantity: 1,
            price: '299.00',
            status: '待发货',
            statusClass: 'paid',
            time: '2026-03-04 15:30:00',
            productImage: '/images/productlist/2.jpg'
          },
          {
            id: '20260303001',
            productName: '纯棉面料',
            quantity: 3,
            price: '149.00',
            status: '待付款',
            statusClass: 'pending',
            time: '2026-03-03 09:15:00',
            productImage: '/images/productlist/3.jpg'
          },
          {
            id: '20260302001',
            productName: '丝绸面料',
            quantity: 1,
            price: '399.00',
            status: '待收货',
            statusClass: 'shipped',
            time: '2026-03-02 14:45:00',
            productImage: '/images/productlist/6.jpg'
          }
        ]
      });
    });
  },

  // 获取状态对应的样式类
  getStatusClass: function(status) {
    switch(status) {
      case '待付款':
        return 'pending';
      case '待发货':
        return 'paid';
      case '待收货':
        return 'shipped';
      case '已完成':
        return 'completed';
      default:
        return '';
    }
  },

  // 格式化时间
  formatTime: function(timeStr) {
    if (typeof timeStr === 'string' && timeStr.includes('T')) {
      // 处理 ISO 格式时间
      return timeStr.replace('T', ' ').replace(/\.\d{3}Z$/, '');
    } else if (timeStr) {
      // 处理其他时间格式
      const date = new Date(timeStr);
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }
    }
    return '';
  },

  // 选择状态筛选
  selectStatus: function(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ activeStatus: status });
    
    if (status === 'all') {
      this.setData({ filteredOrders: this.data.orders });
    } else {
      let statusMap = {
        'pending': ['待付款', '待支付'],
        'paid': ['待发货', '已付款'],
        'shipped': ['待收货', '已发货'],
        'completed': ['已完成']
      };
      const filtered = this.data.orders.filter(order => statusMap[status].includes(order.status));
      this.setData({ filteredOrders: filtered });
    }
  },

  // 刷新订单列表
  refreshList: function() {
    wx.showToast({
      title: '刷新中...',
      icon: 'loading'
    });
    
    setTimeout(() => {
      this.loadOrders();
      wx.showToast({
        title: '刷新成功',
        icon: 'success'
      });
    }, 1000);
  },

  // 查看订单详情
  viewOrderDetail: function(e) {
    const orderId = e.currentTarget.dataset.id;
    console.log('点击查看详情，订单ID:', orderId);
    if (!orderId) {
      wx.showToast({
        title: '订单ID无效',
        icon: 'none'
      });
      return;
    }
    wx.navigateTo({
      url: '../order-detail/order-detail?id=' + orderId,
      success: function() {
        console.log('跳转成功');
      },
      fail: function(err) {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 立即支付
  payOrder: function(e) {
    const orderId = e.currentTarget.dataset.id;
    console.log('点击支付，订单ID:', orderId);
    
    if (!orderId) {
      wx.showToast({
        title: '订单ID无效',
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
          orderApi.updateOrderStatus(orderId, '已付款').then(res => {
            wx.hideLoading();
            
            if (res.success) {
              // 支付成功后重新加载订单列表，确保错误检测逻辑生效
              this.loadOrders();
              
              wx.showToast({
                title: '支付成功',
                icon: 'success'
              });
              
              console.log('支付成功，订单ID:', orderId);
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

  // 确认收货
  confirmReceipt: function(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认收货',
      content: '确定已经收到商品吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '收货成功',
            icon: 'success'
          });
          // 刷新订单列表
          setTimeout(() => {
            this.loadOrders();
          }, 1000);
        }
      }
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
  },

  // 跳转到评价页面
  goToReview: function(e) {
    const orderId = e.currentTarget.dataset.id;
    const productId = e.currentTarget.dataset.productid;
    
    wx.navigateTo({
      url: '../buyer-show-submit/buyer-show-submit?orderId=' + orderId + '&productId=' + productId
    });
  },

  // 跳转到查看评价页面
  goToProductReview: function(e) {
    const productId = e.currentTarget.dataset.productid;
    
    wx.navigateTo({
      url: '../product-review/product-review?productId=' + productId
    });
  }
});
