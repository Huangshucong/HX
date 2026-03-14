const BASE_URL = 'http://127.0.0.1:3000/api';

// 封装请求函数
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? 'Bearer ' + token : ''
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res);
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

// 用户相关API
const userApi = {
  // 登录
  login: (data) => {
    return request({
      url: '/user/login',
      method: 'POST',
      data: data
    });
  },
  
  // 获取用户信息
  getUserInfo: () => {
    return request({
      url: '/user/info',
      method: 'GET'
    });
  },
  
  // 更新用户信息
  updateUserInfo: (data) => {
    return request({
      url: '/user/update',
      method: 'PUT',
      data: data
    });
  }
};

// 商品相关API
const productApi = {
  // 获取商品列表
  getProductList: () => {
    return request({
      url: '/product',
      method: 'GET'
    });
  },
  
  // 获取商品详情
  getProductDetail: (id) => {
    return request({
      url: `/product/${id}`,
      method: 'GET'
    });
  },
  
  // 删除商品
  deleteProduct: (id) => {
    return request({
      url: `/product/${id}`,
      method: 'DELETE'
    });
  }
};

// 订单相关API
const orderApi = {
  // 创建订单
  createOrder: (data) => {
    return request({
      url: '/order',
      method: 'POST',
      data: data
    });
  },
  
  // 获取订单列表
  getOrderList: (userId) => {
    return request({
      url: `/order/user/${userId}`,
      method: 'GET'
    });
  },

  // 更新订单状态
  updateOrderStatus: (orderId, status) => {
    return request({
      url: `/order/${orderId}`,
      method: 'PUT',
      data: { status: status }
    });
  },

  // 获取所有订单（管理员）
  getAllOrders: () => {
    return request({
      url: '/order',
      method: 'GET'
    });
  },

  // 删除订单
  deleteOrder: (orderId) => {
    return request({
      url: `/order/${orderId}`,
      method: 'DELETE'
    });
  }
};

// 买家秀相关API
const buyerShowApi = {
  // 获取买家秀列表
  getBuyerShowList: () => {
    return request({
      url: '/buyerShow',
      method: 'GET'
    });
  },
  
  // 添加买家秀
  addBuyerShow: (data) => {
    return request({
      url: '/buyerShow',
      method: 'POST',
      data: data
    });
  },
  
  // 删除买家秀
  deleteBuyerShow: (id) => {
    return request({
      url: `/buyerShow/${id}`,
      method: 'DELETE'
    });
  }
};

// 地址相关API
const addressApi = {
  // 获取地址列表
  getAddressList: () => {
    return request({
      url: '/address',
      method: 'GET'
    });
  },
  
  // 添加地址
  addAddress: (data) => {
    return request({
      url: '/address',
      method: 'POST',
      data: data
    });
  },
  
  // 更新地址
  updateAddress: (id, data) => {
    return request({
      url: `/address/${id}`,
      method: 'PUT',
      data: data
    });
  },
  
  // 删除地址
  deleteAddress: (id) => {
    return request({
      url: `/address/${id}`,
      method: 'DELETE'
    });
  }
};

// 聊天相关API
const chatApi = {
  // 获取消息列表
  getMessageList: () => {
    return request({
      url: '/chat',
      method: 'GET'
    });
  },
  
  // 获取用户消息
  getUserMessages: (userId) => {
    return request({
      url: `/chat/user/${userId}`,
      method: 'GET'
    });
  },
  
  // 添加消息
  addMessage: (data) => {
    return request({
      url: '/chat',
      method: 'POST',
      data: data
    });
  },
  
  // 标记消息已读
  markAsRead: (id) => {
    return request({
      url: `/chat/${id}/read`,
      method: 'PUT'
    });
  },
  
  // 删除消息
  deleteMessage: (id) => {
    return request({
      url: `/chat/${id}`,
      method: 'DELETE'
    });
  }
};

// 上传相关API
const uploadApi = {
  // 上传单张图片
  uploadImage: (filePath) => {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `http://127.0.0.1:3000/api/upload`,
        filePath: filePath,
        name: 'file',
        header: {
          'Content-Type': 'multipart/form-data'
        },
        success: (res) => {
          const data = JSON.parse(res.data);
          if (data.success) {
            resolve(data);
          } else {
            reject(new Error(data.error || '上传失败'));
          }
        },
        fail: (err) => {
          reject(err);
        }
      });
    });
  },
  
  // 上传多张图片
  uploadMultipleImages: (filePaths) => {
    const uploadPromises = filePaths.map(filePath => {
      return uploadApi.uploadImage(filePath);
    });
    return Promise.all(uploadPromises);
  }
};

module.exports = {
  userApi,
  productApi,
  orderApi,
  buyerShowApi,
  addressApi,
  chatApi,
  uploadApi
};