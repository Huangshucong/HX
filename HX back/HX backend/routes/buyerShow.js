const express = require('express');
const router = express.Router();
const pool = require('../config/db');

/**
 * 获取买家秀列表
 * 对应前端：首页 index.js
 * 请求方式：GET
 * 响应数据：{ success: true, buyerShows: [{ id, userId, productId, userName, content, rating, images, isFeatured, createdAt }] }
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT b.*, p.name as productName, p.image as productImage, u.avatar as userAvatar FROM buyer_shows b LEFT JOIN products p ON b.productId = p.id LEFT JOIN users u ON b.userId = u.id ORDER BY b.isFeatured DESC, b.createdAt DESC'
    );

    // 处理图片路径：将中文文件名转换为数字路径
    const buyerShows = rows.map(show => {
      let productImage = show.productImage;
      // 检查是否包含中文（非ASCII字符）
      if (productImage && productImage.match(/[^\x00-\x7F]+/)) {
        // 如果是中文文件名，使用数字路径
        productImage = `/images/productlist/${show.productId}.jpg`;
      }
      
      return {
        ...show,
        productImage: productImage
      };
    });

    res.json({
      success: true,
      buyerShows: buyerShows
    });
  } catch (error) {
    console.error('获取买家秀列表失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取买家秀列表（后台管理）
 * 对应前端：后台管理 buyershow.html
 * 请求方式：GET
 * 响应数据：{ success: true, data: [{ id, userId, productId, userName, content, rating, images, isFeatured, createdAt }] }
 */
router.get('/list', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT b.*, p.name as productName, p.image as productImage, u.avatar as userAvatar FROM buyer_shows b LEFT JOIN products p ON b.productId = p.id LEFT JOIN users u ON b.userId = u.id ORDER BY b.isFeatured DESC, b.createdAt DESC'
    );

    // 处理图片路径：将中文文件名转换为数字路径
    const buyerShows = rows.map(show => {
      let productImage = show.productImage;
      // 检查是否包含中文（非ASCII字符）
      if (productImage && productImage.match(/[^\x00-\x7F]+/)) {
        // 如果是中文文件名，使用数字路径
        productImage = `/images/productlist/${show.productId}.jpg`;
      }
      
      return {
        ...show,
        productImage: productImage
      };
    });

    res.json({
      success: true,
      data: buyerShows
    });
  } catch (error) {
    console.error('获取买家秀列表失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 添加买家秀
 * 对应前端：后台管理功能
 * 请求方式：POST
 * 请求参数：{ userId, productId, userName, content, rating, images, isFeatured }
 * 响应数据：{ success: true, buyerShow: { id, userId, productId, userName, content, rating, images, isFeatured } }
 */
router.post('/', async (req, res) => {
  try {
    const { userId, productId, userName, content, rating, images, isFeatured } = req.body;

    if (!userId || !productId || !userName || !content) {
      return res.json({ success: false, error: '买家秀信息不完整' });
    }

    const [result] = await pool.execute(
      'INSERT INTO buyer_shows (userId, productId, userName, content, rating, images, isFeatured, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [userId, productId, userName, content, rating || 5, images || '#', isFeatured ? 1 : 0]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [result.insertId]
    );

    res.json({
      success: true,
      buyerShow: rows[0]
    });
  } catch (error) {
    console.error('添加买家秀失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 置顶/取消置顶买家秀
 * 对应前端：后台管理功能
 * 请求方式：PUT
 * 请求参数：/api/buyerShow/:id/top
 * 请求体：{ isFeatured: true/false }
 * 响应数据：{ success: true, buyerShow: { id, isFeatured } }
 */
router.put('/:id/top', async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;

    // 检查买家秀是否存在
    const [existingRows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [id]
    );

    if (existingRows.length === 0) {
      return res.json({ success: false, error: '买家秀不存在' });
    }

    // 更新置顶状态
    await pool.execute(
      'UPDATE buyer_shows SET isFeatured = ?, updatedAt = NOW() WHERE id = ?',
      [isFeatured ? 1 : 0, id]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      buyerShow: rows[0]
    });
  } catch (error) {
    console.error('更新买家秀置顶状态失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 删除买家秀
 * 对应前端：后台管理功能
 * 请求方式：DELETE
 * 请求参数：/api/buyerShow/:id
 * 响应数据：{ success: true, message: '买家秀删除成功' }
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 检查买家秀是否存在
    const [existingRows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [id]
    );

    if (existingRows.length === 0) {
      return res.json({ success: false, error: '买家秀不存在' });
    }

    // 删除买家秀
    await pool.execute('DELETE FROM buyer_shows WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '买家秀删除成功'
    });
  } catch (error) {
    console.error('删除买家秀失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取买家秀详情
 * 对应前端：后台管理功能
 * 请求方式：GET
 * 请求参数：/api/buyerShow/detail?id=xxx
 * 响应数据：{ success: true, data: {...} }
 */
router.get('/detail', async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.json({ success: false, error: '缺少id参数' });
    }

    const [rows] = await pool.execute(
      'SELECT b.*, p.name as productName, u.avatar as userAvatar FROM buyer_shows b LEFT JOIN products p ON b.productId = p.id LEFT JOIN users u ON b.userId = u.id WHERE b.id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.json({ success: false, error: '买家秀不存在' });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('获取买家秀详情失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 更新买家秀
 * 对应前端：后台管理功能
 * 请求方式：PUT
 * 请求参数：/api/buyerShow/update?id=xxx
 * 请求体：{ userId, productId, userName, content, rating, images, isFeatured }
 * 响应数据：{ success: true, message: '更新成功' }
 */
router.put('/update', async (req, res) => {
  try {
    const { id } = req.query;
    const { userId, productId, userName, content, rating, images, isFeatured } = req.body;

    if (!id) {
      return res.json({ success: false, error: '缺少id参数' });
    }

    // 检查买家秀是否存在
    const [existingRows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [id]
    );

    if (existingRows.length === 0) {
      return res.json({ success: false, error: '买家秀不存在' });
    }

    // 更新买家秀
    await pool.execute(
      'UPDATE buyer_shows SET userId = ?, productId = ?, userName = ?, content = ?, rating = ?, images = ?, isFeatured = ?, updatedAt = NOW() WHERE id = ?',
      [userId, productId, userName, content, rating, images, isFeatured ? 1 : 0, id]
    );

    res.json({
      success: true,
      message: '买家秀更新成功'
    });
  } catch (error) {
    console.error('更新买家秀失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 设置首页展示
 * 对应前端：后台管理功能
 * 请求方式：PUT
 * 请求参数：/api/buyerShow/:id/featured
 * 请求体：{ isFeatured: true/false }
 * 响应数据：{ success: true, buyerShow: {...} }
 */
router.put('/:id/featured', async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;

    // 检查买家秀是否存在
    const [existingRows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [id]
    );

    if (existingRows.length === 0) {
      return res.json({ success: false, error: '买家秀不存在' });
    }

    // 更新首页展示状态
    await pool.execute(
      'UPDATE buyer_shows SET isFeatured = ?, updatedAt = NOW() WHERE id = ?',
      [isFeatured ? 1 : 0, id]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM buyer_shows WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      buyerShow: rows[0]
    });
  } catch (error) {
    console.error('更新买家秀首页展示状态失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;