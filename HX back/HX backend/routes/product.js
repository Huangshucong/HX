const express = require('express');
const router = express.Router();
const pool = require('../config/db');

/**
 * 获取商品列表
 * 对应前端：首页 index.js、商品页 product.js
 * 请求方式：GET
 * 响应数据：{ success: true, products: [{ id, name, price, stock, image, description, isHot }] }
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM products ORDER BY id ASC'
    );
    
    // 处理图片路径：将中文文件名转换为数字路径
    const products = rows.map(product => {
      // 检查image字段是否包含中文（非ASCII字符）
      let image = product.image;
      if (image && image.match(/[^\x00-\x7F]+/)) {
        // 如果是中文文件名，使用数字路径
        image = `/images/productlist/${product.id}.jpg`;
      }
      
      return {
        ...product,
        image: image
      };
    });
    
    res.json({
      success: true,
      products: products
    });
  } catch (error) {
    console.error('获取商品列表失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取商品详情
 * 对应前端：商品详情页 product-detail.js
 * 请求方式：GET
 * 请求参数：/api/product/:id
 * 响应数据：{ success: true, product: { id, name, price, stock, image, description, isHot } }
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) {
      return res.json({ success: false, error: '商品不存在' });
    }
    
    // 处理图片路径：将中文文件名转换为数字路径
    const product = rows[0];
    let image = product.image;
    if (image && image.match(/[^\x00-\x7F]+/)) {
      // 如果是中文文件名，使用数字路径
      image = `/images/productlist/${product.id}.jpg`;
    }
    
    res.json({
      success: true,
      product: {
        ...product,
        image: image
      }
    });
  } catch (error) {
    console.error('获取商品详情失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 添加商品（后台管理）
 * 对应前端：后台管理功能
 * 请求方式：POST
 * 请求参数：{ name, price, stock, image, description, isHot }
 * 响应数据：{ success: true, product: { id, name, price, stock, image, description, isHot } }
 */
router.post('/', async (req, res) => {
  try {
    const { name, price, stock, image, description, isHot } = req.body;
    
    if (!name || !price || !stock) {
      return res.json({ success: false, error: '商品名称、价格和库存不能为空' });
    }
    
    const [result] = await pool.execute(
      'INSERT INTO products (name, price, stock, image, description, isHot, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [name, price, stock, image || '#', description || '', isHot ? 1 : 0]
    );
    
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [result.insertId]
    );
    
    res.json({
      success: true,
      product: rows[0]
    });
  } catch (error) {
    console.error('添加商品失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 更新商品（后台管理）
 * 对应前端：后台管理功能
 * 请求方式：PUT
 * 请求参数：/api/product/:id
 * 请求体：{ name, price, stock, image, description, isHot }
 * 响应数据：{ success: true, product: { id, name, price, stock, image, description, isHot } }
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, stock, image, description, isHot } = req.body;
    
    // 检查商品是否存在
    const [existingRows] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );
    
    if (existingRows.length === 0) {
      return res.json({ success: false, error: '商品不存在' });
    }
    
    const existingProduct = existingRows[0];
    
    // 更新商品
    await pool.execute(
      'UPDATE products SET name = ?, price = ?, stock = ?, image = ?, description = ?, isHot = ?, updatedAt = NOW() WHERE id = ?',
      [
        name || existingProduct.name,
        price || existingProduct.price,
        stock || existingProduct.stock,
        image || existingProduct.image,
        description || existingProduct.description,
        isHot !== undefined ? (isHot ? 1 : 0) : existingProduct.isHot,
        id
      ]
    );
    
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      product: rows[0]
    });
  } catch (error) {
    console.error('更新商品失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 删除商品（后台管理）
 * 对应前端：后台管理功能
 * 请求方式：DELETE
 * 请求参数：/api/product/:id
 * 响应数据：{ success: true, message: '商品删除成功' }
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 检查商品是否存在
    const [existingRows] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );
    
    if (existingRows.length === 0) {
      return res.json({ success: false, error: '商品不存在' });
    }
    
    // 删除商品
    await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: '商品删除成功'
    });
  } catch (error) {
    console.error('删除商品失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;