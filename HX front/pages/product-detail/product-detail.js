const { productApi, orderApi } = require('../../utils/request.js');

Page({
  data: {
    product: {
      id: 1,
      name: '法兰绒面料',
      price: 199,
      stock: 100,
      images: [],
      description: '柔软舒适，保暖性好，适合冬季使用',
      tags: ['热销', '柔软', '保暖'],
      isNew: true,
      isHot: true,
      sales: 235,
      rating: 4.8,
      specs: [],
      reviews: []
    },
    quantity: 1,
    cartCount: 0,
    // 购物车动画相关
    showCartAnimation: false,
    animationTop: 0,
    animationLeft: 0,
    animationScale: 1,
    animationOpacity: 1,
    animationDuration: 800
  },

  onLoad: function(options) {
    const productId = options.id;
    // 加载商品详情
    if (productId) {
      this.loadProductDetail(productId);
    }
    // 加载购物车数量
    this.updateCartCount();
  },

  // 检查用户登录状态
  checkLoginStatus: function() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '../login/login'
      });
      return false;
    }
    return true;
  },

  // 加载商品详情
  loadProductDetail: function(productId) {
    productApi.getProductDetail(productId).then(res => {
      if (res.success && res.product) {
        // 处理商品图片
        let images = [];
        
        // 如果有images数组，检查每个图片
        if (res.product.images && res.product.images.length > 0) {
          images = res.product.images.filter(img => {
            // 只保留有效的图片路径
            if (!img || img === '#' || img === '') return false;
            // 检查是否是中文文件名
            if (img.match(/[^\x00-\x7F]+\.jpg$/)) return false;
            return true;
          });
        }
        
        // 如果没有有效图片，使用默认图片
        if (images.length === 0) {
          // 检查单个image字段
          if (res.product.image && res.product.image !== '#' && res.product.image !== '') {
            // 检查是否是中文文件名
            if (!res.product.image.match(/[^\x00-\x7F]+\.jpg$/)) {
              images = [res.product.image];
            }
          }
        }
        
        // 如果仍然没有图片，使用默认路径
        if (images.length === 0) {
          images = [`/images/productlist/${productId}.jpg`];
        }
        
        this.setData({
          product: {
            id: res.product.id,
            name: res.product.name,
            price: parseFloat(res.product.price),
            stock: res.product.stock,
            images: images,
            description: res.product.description || '品质保证',
            tags: (res.product.tags && res.product.tags.length > 0) ? res.product.tags : [],
            isNew: res.product.isNew || false,
            isHot: res.product.isHot || false,
            sales: res.product.sales || 0,
            rating: res.product.rating || 5,
            specs: res.product.specs || [],
            reviews: res.product.reviews || []
          }
        });
      }
    }).catch(err => {
      // 使用默认数据
      this.setData({
        product: {
          id: productId,
          name: '法兰绒面料',
          price: 199,
          stock: 100,
          images: [
            '/images/productlist/1.jpg',
            '/images/productlist/2.jpg',
            '/images/productlist/3.jpg'
          ],
          description: '法兰绒面料是一种柔软舒适的面料，具有良好的保暖性和透气性。采用优质原料制作，手感细腻，适合制作冬季服装、家居用品等。面料色泽鲜艳，不易褪色，经久耐用。',
          tags: ['热销', '柔软', '保暖', '舒适'],
          isNew: true,
          isHot: true,
          sales: 235,
          rating: 4.8,
          specs: [
            { name: '材质', value: '100%聚酯纤维' },
            { name: '克重', value: '280g/m²' },
            { name: '幅宽', value: '150cm' },
            { name: '颜色', value: '多种颜色可选' },
            { name: '用途', value: '服装、家居' },
            { name: '洗涤方式', value: '机洗/手洗' }
          ],
          reviews: [
            {
              id: 1,
              userName: '张小姐',
              content: '面料质量很好，手感柔软，非常满意！',
              rating: 5,
              date: '2024-01-15'
            },
            {
              id: 2,
              userName: '李先生',
              content: '颜色很正，面料舒适，推荐购买！',
              rating: 5,
              date: '2024-01-10'
            },
            {
              id: 3,
              userName: '王女士',
              content: '面料很舒适，保暖性好，冬天用正好。',
              rating: 4,
              date: '2024-01-05'
            }
          ]
        }
      });
    });
  },

  // 减少数量
  decreaseQuantity: function() {
    if (this.data.quantity > 1) {
      this.setData({
        quantity: this.data.quantity - 1
      });
    }
  },

  // 增加数量
  increaseQuantity: function() {
    if (this.data.quantity < this.data.product.stock) {
      this.setData({
        quantity: this.data.quantity + 1
      });
    }
  },

  // 更新购物车数量
  updateCartCount: function() {
    const cart = wx.getStorageSync('cart') || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    this.setData({ cartCount: count });
  },

  // 添加到购物车
  addToCart: function() {
    // 检查用户登录状态
    if (!this.checkLoginStatus()) {
      return;
    }
    
    const product = this.data.product;
    const quantity = this.data.quantity;
    
    // 触发添加动画
    this.startAddToCartAnimation();
    
    // 获取当前购物车
    let cart = wx.getStorageSync('cart') || [];
    
    // 检查商品是否已在购物车中
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      // 处理图片路径，确保不使用中文文件名
      let image = product.images[0] || '/images/logo.jpg';
      if (image.match(/[^\x00-\x7F]+/)) {
        image = `/images/productlist/${product.id}.jpg`;
      }
      
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: image,
        stock: product.stock
      });
    }
    
    // 保存购物车
    wx.setStorageSync('cart', cart);
    
    // 更新购物车数量
    this.updateCartCount();
  },

  // 开始添加到购物车动画
  startAddToCartAnimation: function() {
    const that = this;
    
    // 获取按钮位置
    const buttonRect = {
      top: wx.getSystemInfoSync().windowHeight - 100,
      left: 300
    };
    
    // 获取购物车图标位置
    wx.createSelectorQuery().select('#cartIcon').boundingClientRect(function(rect) {
      if (rect) {
        // 显示动画元素
        that.setData({
          showCartAnimation: true,
          animationTop: buttonRect.top,
          animationLeft: buttonRect.left,
          animationScale: 1,
          animationOpacity: 1
        });
        
        // 延迟执行动画
        setTimeout(function() {
          // 移动到购物车
          that.setData({
            animationTop: rect.top,
            animationLeft: rect.left,
            animationScale: 0.5,
            animationOpacity: 0.5
          });
          
          // 购物车图标动画
          const cartIcon = wx.createSelectorQuery().select('#cartIcon');
          cartIcon.fields({ size: true }, function() {
            // 添加动画类
            that.setData({ 'cartIcon.animate': true });
            setTimeout(function() {
              that.setData({ 'cartIcon.animate': false });
            }, 600);
          }).exec();
          
          // 动画结束后隐藏
          setTimeout(function() {
            that.setData({ showCartAnimation: false });
            
            // 显示成功提示
            wx.showToast({
              title: '已添加到购物车',
              icon: 'success',
              duration: 1500
            });
          }, that.data.animationDuration);
        }, 100);
      }
    }).exec();
  },

  // 立即购买
  buyNow: function() {
    // 检查用户登录状态
    if (!this.checkLoginStatus()) {
      return;
    }
    
    // 跳转到订单页面
    wx.navigateTo({
      url: '../order/order?productId=' + this.data.product.id + '&quantity=' + this.data.quantity
    });
  },

  // 联系客服
  contactService: function() {
    // 跳转到在线解答页面
    wx.navigateTo({
      url: '../consult/consult?productId=' + this.data.product.id
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack({
      delta: 1
    });
  },

  // 分享商品
  shareProduct: function() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  // 查看全部评价
  viewAllReviews: function() {
    wx.showToast({
      title: '评价功能开发中',
      icon: 'none'
    });
  },

  // 跳转到首页
  goToHome: function() {
    wx.switchTab({
      url: '../index/index'
    });
  },

  // 跳转到购物车
  goToCart: function() {
    wx.navigateTo({
      url: '../cart/cart'
    });
  },

  // 分享到好友
  onShareAppMessage: function() {
    const product = this.data.product;
    return {
      title: product.name,
      imageUrl: product.images[0] || '/images/logo.jpg',
      path: '/pages/product-detail/product-detail?id=' + product.id
    };
  },

  // 分享到朋友圈
  onShareTimeline: function() {
    const product = this.data.product;
    return {
      title: product.name,
      imageUrl: product.images[0] || '/images/logo.jpg',
    };
  }
});
