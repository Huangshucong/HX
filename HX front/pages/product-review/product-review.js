const { buyerShowApi } = require('../../utils/request.js');

Page({
  data: {
    reviews: [],
    topPadding: 0
  },

  onLoad: function() {
    // 适配刘海屏
    this.adaptSafeArea();
    // 加载评价数据
    this.loadReviews();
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

  // 格式化时间
  formatTime: function(timeStr) {
    if (typeof timeStr === 'string' && timeStr.includes('T')) {
      return timeStr.replace('T', ' ').replace(/\.\d{3}Z$/, '');
    }
    return timeStr || new Date().toLocaleDateString();
  },

  // 加载评价数据
  loadReviews: function() {
    buyerShowApi.getBuyerShowList().then(res => {
      if (res.success && res.buyerShows && res.buyerShows.length > 0) {
        const reviews = res.buyerShows.map((show, index) => {
          // 处理图片：优先使用用户上传的图片
          // 根据 productId 确定商品图片，确保法兰绒(产品1)和德绒(产品2)显示正确的图片
          let imageUrl = `/images/productlist/${show.productId || 1}.jpg`;
          
          // 检查用户上传的图片 (images字段)
          if (show.images && show.images !== '#' && show.images !== '') {
            // 如果是多个图片，取第一张
            const imageList = show.images.split(',');
            if (imageList.length > 0 && imageList[0].startsWith('/uploads/')) {
              // 用户上传的图片，需要拼接完整URL
              imageUrl = 'http://127.0.0.1:3000' + imageList[0];
            } else if (imageList.length > 0 && !imageList[0].match(/[^\x00-\x7F]+/)) {
              // 如果不是中文路径，使用它
              imageUrl = imageList[0];
            }
          }
          
          // 如果后端返回了处理过的商品图片，使用它
          if (show.productImage && !show.productImage.match(/[^\x00-\x7F]+/)) {
            imageUrl = show.productImage;
          }
          
          return {
            id: show.id,
            userName: show.userName,
            comment: show.content || show.comment,
            image: imageUrl,
            productId: show.productId,
            productName: show.productName || '面料',
            rating: show.rating || 5,
            userAvatar: '/images/logo.jpg',
            createdAt: this.formatTime(show.createdAt)
          };
        });
        this.setData({ reviews });
      } else {
        console.log('数据库中没有评价数据');
        this.setData({ reviews: [] });
      }
    }).catch(err => {
      console.error('加载评价失败:', err);
      this.setData({ reviews: [] });
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  },

  // 跳转到买家秀详情
  goToBuyerShowDetail: function(e) {
    const showId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '../buyer-show-detail/buyer-show-detail?id=' + showId
    });
  }
});