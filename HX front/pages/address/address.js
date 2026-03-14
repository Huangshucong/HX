const { addressApi } = require('../../utils/request.js');

Page({
  data: {
    topPadding: 0,
    addresses: []
  },

  onLoad: function(options) {
    // 计算顶部安全距离
    const res = wx.getSystemInfoSync();
    this.setData({
      topPadding: res.safeArea?.top || 0
    });
    
    // 加载地址列表
    this.loadAddresses();
  },

  onShow: function() {
    // 每次显示页面时刷新地址列表
    this.loadAddresses();
  },

  // 加载地址列表
  loadAddresses: function() {
    // 从服务器获取地址列表
    addressApi.getAddressList().then(res => {
      if (res.success) {
        this.setData({
          addresses: res.addresses || []
        });
      } else {
        wx.showToast({
          title: res.error || '加载地址失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('加载地址失败:', err);
      wx.showToast({
        title: '加载地址失败',
        icon: 'none'
      });
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  },

  // 选择地址
  selectAddress: function(e) {
    const addressId = e.currentTarget.dataset.id;
    const address = this.data.addresses.find(item => item.id === addressId);
    
    // 保存为默认地址
    wx.setStorageSync('selectedAddress', address);
    
    // 传递选择的地址回上一页
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    if (prevPage) {
      prevPage.setData({
        selectedAddress: address
      });
      
      wx.showToast({
        title: '地址选择成功',
        icon: 'success',
        duration: 1500,
        success: () => {
          setTimeout(() => {
            wx.navigateBack();
          }, 500);
        }
      });
    }
  },

  // 添加地址
  addAddress: function() {
    wx.navigateTo({
      url: '/pages/address-edit/address-edit'
    });
  },

  // 编辑地址
  editAddress: function(e) {
    const addressId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/address-edit/address-edit?id=${addressId}`
    });
  },

  // 删除地址
  deleteAddress: function(e) {
    const addressId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个地址吗？',
      success: (res) => {
        if (res.confirm) {
          // 调用API删除地址
          addressApi.deleteAddress(addressId).then(res => {
            if (res.success) {
              // 重新加载地址列表
              this.loadAddresses();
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
            console.error('删除地址失败:', err);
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