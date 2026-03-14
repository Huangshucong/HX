const { productApi, buyerShowApi, uploadApi } = require('../../utils/request.js');

Page({
  data: {
    orderId: null,
    productId: null,
    product: null,
    rating: 5,
    content: '',
    images: [],
    topPadding: 0,
    ratingText: '非常满意',
    canSubmit: false
  },

  onLoad: function(options) {
    // 适配刘海屏
    this.adaptSafeArea();
    
    const orderId = options.orderId;
    const productId = options.productId;
    
    this.setData({
      orderId: orderId,
      productId: productId
    });
    
    // 加载商品信息
    if (productId) {
      this.loadProductInfo(productId);
    }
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

  // 加载商品信息
  loadProductInfo: function(productId) {
    productApi.getProductDetail(productId).then(res => {
      if (res.success && res.product) {
        this.setData({
          product: res.product
        });
      }
    }).catch(err => {
      console.error('加载商品信息失败:', err);
    });
  },

  // 设置评分
  setRating: function(e) {
    const rating = e.currentTarget.dataset.rating;
    const ratingTexts = ['非常不满意', '不满意', '一般', '满意', '非常满意'];
    
    this.setData({
      rating: rating,
      ratingText: ratingTexts[rating - 1]
    });
  },

  // 输入评价内容
  onContentInput: function(e) {
    const content = e.detail.value;
    this.setData({
      content: content,
      canSubmit: content.trim().length > 0
    });
  },

  // 选择图片
  chooseImage: function() {
    const remainingCount = 6 - this.data.images.length;
    
    wx.chooseImage({
      count: remainingCount,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = res.tempFilePaths;
        this.setData({
          images: [...this.data.images, ...newImages]
        });
      }
    });
  },

  // 删除图片
  deleteImage: function(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images;
    images.splice(index, 1);
    
    this.setData({
      images: images
    });
  },

  // 提交评价
  submitReview: function() {
    if (!this.data.content.trim()) {
      wx.showToast({
        title: '请输入评价内容',
        icon: 'none'
      });
      return;
    }

    const userInfo = wx.getStorageSync('userInfo');
    const userId = wx.getStorageSync('userId');
    
    if (!userId) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '提交中...'
    });

    // 如果有图片，先上传图片
    if (this.data.images.length > 0) {
      // 上传所有图片
      uploadApi.uploadMultipleImages(this.data.images).then(uploadResults => {
        // 获取上传后的图片URL
        const imageUrls = uploadResults.map(result => result.url).join(',');
        
        // 构建评价数据
        const reviewData = {
          userId: userId,
          productId: this.data.productId,
          userName: userInfo.username || userInfo.phone || '匿名用户',
          content: this.data.content,
          rating: this.data.rating,
          images: imageUrls,
          userAvatar: userInfo.avatar || '#',
          isFeatured: 0
        };

        // 调用API提交评价
        return buyerShowApi.addBuyerShow(reviewData);
      }).then(res => {
        wx.hideLoading();
        
        if (res.success) {
          wx.showToast({
            title: '评价成功',
            icon: 'success'
          });
          
          // 标记订单为已评价
          if (this.data.orderId) {
            const reviewedOrders = wx.getStorageSync('reviewedOrders') || [];
            if (!reviewedOrders.includes(this.data.orderId)) {
              reviewedOrders.push(this.data.orderId);
              wx.setStorageSync('reviewedOrders', reviewedOrders);
            }
          }
          
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.error || '评价失败',
            icon: 'none'
          });
        }
      }).catch(err => {
        wx.hideLoading();
        console.error('提交评价失败:', err);
        wx.showToast({
          title: '评价提交失败',
          icon: 'none'
        });
      });
    } else {
      // 没有图片，直接提交评价
      const reviewData = {
        userId: userId,
        productId: this.data.productId,
        userName: userInfo.username || userInfo.phone || '匿名用户',
        content: this.data.content,
        rating: this.data.rating,
        images: '',
        userAvatar: userInfo.avatar || '#',
        isFeatured: 0
      };

      // 调用API提交评价
      buyerShowApi.addBuyerShow(reviewData).then(res => {
        wx.hideLoading();
        
        if (res.success) {
          wx.showToast({
            title: '评价成功',
            icon: 'success'
          });
          
          // 标记订单为已评价
          if (this.data.orderId) {
            const reviewedOrders = wx.getStorageSync('reviewedOrders') || [];
            if (!reviewedOrders.includes(this.data.orderId)) {
              reviewedOrders.push(this.data.orderId);
              wx.setStorageSync('reviewedOrders', reviewedOrders);
            }
          }
          
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.error || '评价失败',
            icon: 'none'
          });
        }
      }).catch(err => {
        wx.hideLoading();
        console.error('提交评价失败:', err);
        wx.showToast({
          title: '评价提交失败',
          icon: 'none'
        });
      });
    }
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  }
});