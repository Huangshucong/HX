const { productApi, buyerShowApi } = require('../../utils/request.js');

Page({
  data: {
    banners: [],
    buyerShows: [],
    hotProducts: []
  },

  onLoad: function() {
    // 适配刘海屏
    this.adaptSafeArea();
    // 加载轮播图数据
    this.loadBanners();
    // 加载买家秀数据
    this.loadBuyerShows();
    // 加载热门产品
    this.loadHotProducts();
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

  onShow: function() {
    // 每次显示页面时刷新数据
    this.loadBuyerShows();
    this.loadHotProducts();
  },

  // 加载轮播图数据（使用本地banner图片）
  loadBanners: function() {
    // 直接使用本地banner图片
    this.setData({
      banners: [
        {
          id: 11, 
          title: '新品推荐', 
          subtitle: '天鹅绒面料 · 柔软顺滑', 
          image: '/images/banner/banner1.png', 
          productId: 11 
        },
        {
          id: 1, 
          title: '当季热销', 
          subtitle: '法兰绒面料 · 柔软舒适', 
          image: '/images/banner/banner2.jpg', 
          productId: 1 
        },
        {
          id: 3, 
          title: '精选面料', 
          subtitle: '纯棉面料 · 质感丰富', 
          image: '/images/banner/banner3.jpg', 
          productId: 3 
        }
      ]
    });
  },

  // 加载热门产品
  loadHotProducts: function() {
    productApi.getProductList().then(res => {
      if (res.success && res.products && res.products.length > 0) {
        const hotProducts = res.products.map((product, index) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: `/images/productlist/${product.id}.jpg`,
          tags: (product.tags && product.tags.length > 0) ? product.tags : [],
          isNew: product.isNew || false
        })).slice(0, 4);
        this.setData({ hotProducts });
      } else {
        this.setData({ hotProducts: [] });
      }
    }).catch(err => {
      this.setData({ hotProducts: [] });
    });
  },

  // 加载买家秀数据
  loadBuyerShows: function() {
    buyerShowApi.getBuyerShowList().then(res => {
      if (res.success && res.buyerShows && res.buyerShows.length > 0) {
        const buyerShows = res.buyerShows.map((show, index) => {
          // 处理图片：优先使用用户上传的图片，如果没有则使用商品图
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
            userAvatar: '/images/logo.jpg',
            rating: show.rating || 5
          };
        });
        this.setData({ buyerShows });
      } else {
        this.setData({ buyerShows: [] });
      }
    }).catch(err => {
      this.setData({ buyerShows: [] });
    });
  },

  // 跳转到商品页
  goToProduct: function() {
    wx.switchTab({
      url: '../product/product'
    });
  },

  // 跳转到商品详情页
  goToProductDetail: function(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '../product-detail/product-detail?id=' + productId
    });
  },

  // 跳转到产品评价
  goToProductReview: function() {
    wx.navigateTo({
      url: '../product-review/product-review'
    });
  },

  // 跳转到买家秀详情
  goToBuyerShowDetail: function(e) {
    const showId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '../buyer-show-detail/buyer-show-detail?id=' + showId
    });
  },

  // 跳转到关于我们
  goToAbout: function() {
    wx.showToast({
      title: '关于我们功能开发中',
      icon: 'none'
    });
  }
});
