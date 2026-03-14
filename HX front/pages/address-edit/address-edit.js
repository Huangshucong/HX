const { addressApi } = require('../../utils/request.js');

Page({
  data: {
    topPadding: 0,
    isEdit: false,
    formData: {
      id: '',
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      detail: '',
      isDefault: false
    }
  },

  onLoad: function(options) {
    // 计算顶部安全距离
    const res = wx.getSystemInfoSync();
    this.setData({
      topPadding: res.safeArea?.top || 0
    });
    
    // 检查是否是编辑模式
    if (options.id) {
      this.setData({
        isEdit: true
      });
      this.loadAddress(options.id);
    }
  },

  // 加载地址数据
  loadAddress: function(id) {
    // 从服务器获取地址列表，找到对应的地址
    addressApi.getAddressList().then(res => {
      if (res.success && res.addresses) {
        const address = res.addresses.find(item => item.id == id);
        if (address) {
          this.setData({
            formData: {
              id: address.id,
              name: address.name,
              phone: address.phone,
              province: address.province,
              city: address.city,
              district: address.district,
              detail: address.detail,
              isDefault: address.isDefault === 1
            }
          });
        }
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

  // 输入事件处理
  bindNameInput: function(e) {
    this.setData({
      'formData.name': e.detail.value
    });
  },

  bindPhoneInput: function(e) {
    this.setData({
      'formData.phone': e.detail.value
    });
  },

  bindProvinceInput: function(e) {
    this.setData({
      'formData.province': e.detail.value
    });
  },

  bindCityInput: function(e) {
    this.setData({
      'formData.city': e.detail.value
    });
  },

  bindDistrictInput: function(e) {
    this.setData({
      'formData.district': e.detail.value
    });
  },

  bindDetailInput: function(e) {
    this.setData({
      'formData.detail': e.detail.value
    });
  },

  // 切换默认地址
  toggleDefault: function() {
    this.setData({
      'formData.isDefault': !this.data.formData.isDefault
    });
  },

  // 保存地址
  saveAddress: function() {
    const formData = this.data.formData;
    
    // 验证表单
    if (!formData.name) {
      wx.showToast({ title: '请输入收货人姓名', icon: 'none' });
      return;
    }
    
    if (!formData.phone || !/^1[3-9]\d{9}$/.test(formData.phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    
    if (!formData.province || !formData.city || !formData.district) {
      wx.showToast({ title: '请输入完整的地区信息', icon: 'none' });
      return;
    }
    
    if (!formData.detail) {
      wx.showToast({ title: '请输入详细地址', icon: 'none' });
      return;
    }
    
    const addressData = {
      name: formData.name,
      phone: formData.phone,
      province: formData.province,
      city: formData.city,
      district: formData.district,
      detail: formData.detail,
      isDefault: formData.isDefault
    };
    
    if (this.data.isEdit) {
      // 编辑地址
      addressApi.updateAddress(formData.id, addressData).then(res => {
        if (res.success) {
          wx.showToast({
            title: '编辑成功',
            icon: 'success',
            success: () => {
              setTimeout(() => {
                wx.navigateBack();
              }, 1500);
            }
          });
        } else {
          wx.showToast({
            title: res.error || '编辑失败',
            icon: 'none'
          });
        }
      }).catch(err => {
        console.error('编辑地址失败:', err);
        wx.showToast({
          title: '编辑失败',
          icon: 'none'
        });
      });
    } else {
      // 添加新地址
      addressApi.addAddress(addressData).then(res => {
        if (res.success) {
          wx.showToast({
            title: '添加成功',
            icon: 'success',
            success: () => {
              setTimeout(() => {
                wx.navigateBack();
              }, 1500);
            }
          });
        } else {
          wx.showToast({
            title: res.error || '添加失败',
            icon: 'none'
          });
        }
      }).catch(err => {
        console.error('添加地址失败:', err);
        wx.showToast({
          title: '添加失败',
          icon: 'none'
        });
      });
    }
  }
});
