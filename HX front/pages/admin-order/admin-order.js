const { orderApi } = require('../../utils/request.js');

Page({
  data: {
    orders: [],
    filteredOrders: [],
    activeStatus: 'all',
    topPadding: 0,
    statusList: [
      { key: 'all', name: '全部' },
      { key: 'paid', name: '待发货' },
      { key: 'shipped', name: '待收货' },
      { key: 'completed', name: '已完成' }
    ]
  },

  onLoad: function() {
    this.adaptSafeArea();
    this.loadOrders();
  },

  onShow: function() {
    this.loadOrders();
  },

  adaptSafeArea: function() {
    const systemInfo = wx.getSystemInfoSync();
    const safeArea = systemInfo.safeArea;
    const statusBarHeight = systemInfo.statusBarHeight;
    const topPadding = safeArea.top || statusBarHeight + 20;
    this.setData({ topPadding });
  },

  // 加载订单列表
  loadOrders: function() {
    wx.showLoading({ title: '加载中...' });
    
    // 获取所有用户的订单（管理员权限）
    orderApi.getAllOrders().then(res => {
      wx.hideLoading();
      if (res.success && res.orders) {
        const orders = res.orders.map(order => {
          // 处理商品图片：只使用数字命名的图片路径
          let productImage = '/images/productlist/' + order.productId + '.jpg';
          if (order.productImage && order.productImage !== '#' && order.productImage !== '') {
            // 检查是否是数字命名的图片路径或完整URL
            if (order.productImage.match(/^\d+\.jpg$/) || 
                order.productImage.startsWith('http') || 
                order.productImage.startsWith('/images/')) {
              productImage = order.productImage;
            }
          }
          
          return {
            id: order.orderId || order.id,
            productId: order.productId,
            productName: order.productName || '商品名称',
            productImage: productImage,
            quantity: order.quantity,
            price: parseFloat(order.price).toFixed(2),
            totalPrice: (parseFloat(order.price) * order.quantity).toFixed(2),
            status: order.status,
            statusClass: this.getStatusClass(order.status),
            userName: order.userName || '用户' + order.userId,
            userPhone: order.receiverPhone || '',
            receiverName: order.receiverName || '',
            receiverPhone: order.receiverPhone || '',
            receiverAddress: order.receiverAddress || '',
            createdAt: this.formatTime(order.createdAt)
          };
        });
        
        this.setData({ orders });
        this.filterOrders();
      } else {
        // 使用模拟数据
        this.setData({
          orders: [
            {
              id: 'HX20260310001',
              productName: '法兰绒面料',
              productImage: '/images/productlist/1.jpg',
              quantity: 2,
              price: '199.00',
              totalPrice: '398.00',
              status: '已付款',
              statusClass: 'paid',
              userName: '张三',
              receiverName: '张三',
              receiverPhone: '138****8888',
              receiverAddress: '广东省广州市天河区xxx街道xxx号',
              createdAt: '2026-03-10 10:30:00'
            }
          ]
        });
        this.filterOrders();
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('加载订单失败:', err);
      // 使用模拟数据
      this.setData({
        orders: [
          {
            id: 'HX20260310001',
            productName: '法兰绒面料',
            productImage: '/images/productlist/1.jpg',
            quantity: 2,
            price: '199.00',
            totalPrice: '398.00',
            status: '已付款',
            statusClass: 'paid',
            userName: '张三',
            receiverName: '张三',
            receiverPhone: '138****8888',
            receiverAddress: '广东省广州市天河区xxx街道xxx号',
            createdAt: '2026-03-10 10:30:00'
          }
        ]
      });
      this.filterOrders();
    });
  },

  // 格式化时间
  formatTime: function(timeStr) {
    if (typeof timeStr === 'string' && timeStr.includes('T')) {
      return timeStr.replace('T', ' ').replace(/\.\d{3}Z$/, '');
    }
    return timeStr;
  },

  // 获取状态样式类
  getStatusClass: function(status) {
    switch(status) {
      case '待支付':
      case '待付款':
        return 'pending';
      case '已付款':
        return 'paid';
      case '已发货':
      case '待收货':
        return 'shipped';
      case '已完成':
        return 'completed';
      default:
        return '';
    }
  },

  // 筛选订单
  filterOrders: function() {
    const { activeStatus, orders } = this.data;
    
    if (activeStatus === 'all') {
      this.setData({ filteredOrders: orders });
    } else {
      const statusMap = {
        'paid': ['已付款'],
        'shipped': ['已发货', '待收货'],
        'completed': ['已完成']
      };
      const filtered = orders.filter(order => statusMap[activeStatus].includes(order.status));
      this.setData({ filteredOrders: filtered });
    }
  },

  // 选择状态
  selectStatus: function(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ activeStatus: status });
    this.filterOrders();
  },

  // 发货
  shipOrder: function(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认发货',
      content: '确认将该订单标记为已发货吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          // 调用后端API更新订单状态
          orderApi.updateOrderStatus(orderId, '已发货').then(res => {
            wx.hideLoading();
            
            if (res.success) {
              // 更新订单状态
              const orders = this.data.orders.map(order => {
                if (order.id === orderId) {
                  return {
                    ...order,
                    status: '已发货',
                    statusClass: 'shipped'
                  };
                }
                return order;
              });
              
              this.setData({ orders });
              this.filterOrders();
              
              wx.showToast({
                title: '发货成功',
                icon: 'success'
              });
            } else {
              wx.showToast({
                title: res.error || '发货失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('发货失败:', err);
            wx.showToast({
              title: '发货失败',
              icon: 'none'
            });
          });
        }
      }
    });
  },

  // 返回
  goBack: function() {
    wx.navigateBack();
  },

  // 删除订单
  deleteOrder: function(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个订单吗？删除后无法恢复！',
      confirmColor: '#ff6b6b',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          
          // 调用后端API删除订单
          orderApi.deleteOrder(orderId).then(res => {
            wx.hideLoading();
            
            if (res.success) {
              // 从列表中移除
              const orders = this.data.orders.filter(order => order.id !== orderId);
              this.setData({ orders });
              this.filterOrders();
              
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
            } else {
              wx.showToast({
                title: res.error || '删除失败',
                icon: 'none'
              });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('删除失败:', err);
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          });
        }
      }
    });
  }
});
