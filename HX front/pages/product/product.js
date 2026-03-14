const { productApi } = require('../../utils/request.js');

Page({
  data: {
    products: [],
    searchKeyword: '',
    cartCount: 0,
    hasMore: true,
    page: 1,
    pageSize: 10,
    // 购物车动画相关
    showCartAnimation: false,
    animationTop: 0,
    animationLeft: 0,
    animationScale: 1,
    animationOpacity: 1,
    animationDuration: 800,
    animationImage: ''
  },

  onLoad: function() {
    // 适配刘海屏
    this.adaptSafeArea();
    // 加载商品列表
    this.loadProducts();
    // 加载购物车数量
    this.updateCartCount();
  },

  onShow: function() {
    // 每次显示页面时检查登录状态
    this.checkLoginStatus();
    // 刷新数据
    this.loadProducts();
    this.updateCartCount();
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

  // 检查用户登录状态
  checkLoginStatus: function() {
    const token = wx.getStorageSync('token');
    if (!token) {
      console.log('用户未登录，但继续显示商品列表');
      // 不跳转到登录页面，允许用户浏览商品
    }
  },

  // 加载商品列表
  loadProducts: function() {
    productApi.getProductList().then(res => {
      if (res.success && res.products && res.products.length > 0) {
        let products = res.products.map((product, index) => {
          // 处理商品图片：只使用数字命名的图片路径
          let image = `/images/productlist/${product.id}.jpg`;
          if (product.image && product.image !== '#' && product.image !== '') {
            // 检查是否是数字命名的图片路径或完整URL
            if (product.image.match(/^\d+\.jpg$/) || 
                product.image.startsWith('http') || 
                product.image.startsWith('/images/')) {
              image = product.image;
            }
          }
          
          return {
            id: product.id,
            name: product.name,
            price: parseFloat(product.price),
            stock: product.stock,
            image: image,
            description: product.description || '品质保证',
            tags: (product.tags && product.tags.length > 0) ? product.tags : [],
            isNew: product.isNew || false,
            isHot: product.isHot || false
          };
        });
        
        // 应用搜索筛选
        if (this.data.searchKeyword) {
          const keyword = this.data.searchKeyword.toLowerCase();
          products = products.filter(product => 
            product.name.toLowerCase().includes(keyword) ||
            product.description.toLowerCase().includes(keyword)
          );
        }
        
        this.setData({ products });
      } else {
        console.log('数据库中没有商品数据');
        this.setData({ products: [] });
      }
    }).catch(err => {
      console.error('加载商品列表失败:', err);
      this.setData({ products: [] });
    });
  },

  // 搜索功能
  onSearch: function(e) {
    this.setData({
      searchKeyword: e.detail.value,
      page: 1
    });
    // 执行搜索
    this.loadProducts();
  },



  // 加入购物车
  addToCart: function(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.products.find(p => p.id === productId);
    
    if (product) {
      // 触发添加动画
      this.startAddToCartAnimation(e, product.image);
      
      // 获取购物车数据
      let cart = wx.getStorageSync('cart') || [];
      
      // 检查商品是否已在购物车
      const existingItem = cart.find(item => item.id === productId);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1,
          stock: product.stock
        });
      }
      
      // 保存购物车数据
      wx.setStorageSync('cart', cart);
      
      // 更新购物车数量
      this.updateCartCount();
    }
  },

  // 开始添加到购物车动画
  startAddToCartAnimation: function(e, imageUrl) {
    const that = this;
    
    // 获取按钮位置
    wx.createSelectorQuery().select(`#product-${e.currentTarget.dataset.id}`).boundingClientRect(function(buttonRect) {
      if (buttonRect) {
        // 获取购物车图标位置
        wx.createSelectorQuery().select('#cartIcon').boundingClientRect(function(cartRect) {
          if (cartRect) {
            // 显示动画元素
            that.setData({
              showCartAnimation: true,
              animationImage: imageUrl,
              animationTop: buttonRect.top,
              animationLeft: buttonRect.left,
              animationScale: 1,
              animationOpacity: 1
            });
            
            // 延迟执行动画
            setTimeout(function() {
              // 移动到购物车
              that.setData({
                animationTop: cartRect.top,
                animationLeft: cartRect.left,
                animationScale: 0.5,
                animationOpacity: 0.5
              });
              
              // 购物车图标动画
              const cartButton = wx.createSelectorQuery().select('#cartIcon');
              cartButton.fields({ size: true }, function() {
                // 添加动画类
                const cartButtonElement = wx.createSelectorQuery().select('#cartIcon');
                cartButtonElement.fields({ size: true }, function() {
                  // 模拟动画
                  setTimeout(function() {
                    // 动画结束后隐藏
                    that.setData({ showCartAnimation: false });
                    
                    // 显示成功提示
                    wx.showToast({
                      title: '已加入购物车',
                      icon: 'success',
                      duration: 1500
                    });
                  }, that.data.animationDuration);
                }).exec();
              }).exec();
            }, 100);
          }
        }).exec();
      }
    }).exec();
  },

  // 更新购物车数量
  updateCartCount: function() {
    const cart = wx.getStorageSync('cart') || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    this.setData({ cartCount: count });
  },

  // 加载更多
  loadMore: function() {
    // 这里可以添加分页加载逻辑
    this.setData({ hasMore: false });
    wx.showToast({
      title: '已加载全部商品',
      icon: 'none'
    });
  },

  // 跳转到商品详情页
  goToProductDetail: function(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '../product-detail/product-detail?id=' + productId
    });
  },

  // 跳转到购物车
  goToCart: function() {
    wx.navigateTo({
      url: '../cart/cart'
    });
  }
});
