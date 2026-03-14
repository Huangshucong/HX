const { buyerShowApi } = require('../../utils/request.js');

Page({
  data: {
    review: null,
    topPadding: 0
  },

  onLoad: function(options) {
    // 适配刘海屏
    this.adaptSafeArea();
    
    // 获取传递的买家秀ID
    const showId = options.id;
    if (showId) {
      // 加载评价详情
      this.loadReviewDetail(showId);
    }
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

  // 加载评价详情
  loadReviewDetail: function(showId) {
    // 由于我们没有单独的详情API，先获取所有买家秀然后过滤
    buyerShowApi.getBuyerShowList().then(res => {
      if (res.success && res.buyerShows && res.buyerShows.length > 0) {
        // 找到对应的买家秀
        const review = res.buyerShows.find(show => show.id == showId);
        if (review) {
          // 格式化时间
          let createdAt = review.createdAt || new Date().toLocaleDateString();
          if (typeof createdAt === 'string' && createdAt.includes('T')) {
            createdAt = createdAt.replace('T', ' ').replace(/\.\d{3}Z$/, '');
          }
          
          // 处理图片：优先使用用户上传的图片，其次使用商品图
          // 根据 productId 确定商品图片，确保法兰绒(产品1)和德绒(产品2)显示正确的图片
          let imageUrl = `/images/productlist/${review.productId || 1}.jpg`;
          
          // 检查用户上传的图片 (images字段)
          if (review.images && review.images !== '#' && review.images !== '') {
            // 如果是多个图片，取第一张
            const imageList = review.images.split(',');
            if (imageList.length > 0 && imageList[0].startsWith('/uploads/')) {
              // 用户上传的图片，需要拼接完整URL
              imageUrl = 'http://127.0.0.1:3000' + imageList[0];
            } else if (imageList.length > 0 && !imageList[0].match(/[^\x00-\x7F]+/)) {
              // 如果不是中文路径，使用它
              imageUrl = imageList[0];
            }
          }
          
          // 如果后端返回了处理过的商品图片，使用它
          if (review.productImage && !review.productImage.match(/[^\x00-\x7F]+/)) {
            imageUrl = review.productImage;
          }
          
          this.setData({
            review: {
              id: review.id,
              userName: review.userName,
              comment: review.content || review.comment,
              image: imageUrl,
              productId: review.productId,
              productName: review.productName || '面料',
              rating: review.rating || 5,
              userAvatar: '/images/logo.jpg',
              createdAt: createdAt
            }
          });
        } else {
          console.log('未找到对应的评价');
          this.setData({ review: null });
        }
      } else {
        console.log('数据库中没有评价数据');
        this.setData({ review: null });
      }
    }).catch(err => {
      console.error('加载评价失败:', err);
      this.setData({ review: null });
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  }
});