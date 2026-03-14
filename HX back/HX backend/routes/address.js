const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

/**
 * 获取用户地址列表
 * 请求方式：GET
 * 请求头：Authorization: Bearer <token>
 * 响应数据：{ success: true, addresses: [...] }
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const [rows] = await pool.execute(
      'SELECT * FROM addresses WHERE userId = ? ORDER BY isDefault DESC, createdAt DESC',
      [userId]
    );
    
    res.json({
      success: true,
      addresses: rows
    });
  } catch (error) {
    console.error('获取地址列表失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 添加新地址
 * 请求方式：POST
 * 请求头：Authorization: Bearer <token>
 * 请求参数：{ name, phone, province, city, district, detail, isDefault }
 * 响应数据：{ success: true, address: {...} }
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, province, city, district, detail, isDefault } = req.body;
    
    // 验证必填字段
    if (!name || !phone || !province || !city || !district || !detail) {
      return res.json({ success: false, error: '请填写完整的地址信息' });
    }
    
    // 如果设为默认，先将其他地址设为非默认
    if (isDefault) {
      await pool.execute(
        'UPDATE addresses SET isDefault = 0 WHERE userId = ?',
        [userId]
      );
    }
    
    // 插入新地址
    const [result] = await pool.execute(
      'INSERT INTO addresses (userId, name, phone, province, city, district, detail, isDefault) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, name, phone, province, city, district, detail, isDefault ? 1 : 0]
    );
    
    // 获取新创建的地址
    const [rows] = await pool.execute(
      'SELECT * FROM addresses WHERE id = ?',
      [result.insertId]
    );
    
    res.json({
      success: true,
      address: rows[0]
    });
  } catch (error) {
    console.error('添加地址失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 更新地址
 * 请求方式：PUT
 * 请求头：Authorization: Bearer <token>
 * 请求参数：{ id, name, phone, province, city, district, detail, isDefault }
 * 响应数据：{ success: true, address: {...} }
 */
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const addressId = req.params.id;
    const { name, phone, province, city, district, detail, isDefault } = req.body;
    
    // 验证必填字段
    if (!name || !phone || !province || !city || !district || !detail) {
      return res.json({ success: false, error: '请填写完整的地址信息' });
    }
    
    // 检查地址是否属于当前用户
    const [existing] = await pool.execute(
      'SELECT * FROM addresses WHERE id = ? AND userId = ?',
      [addressId, userId]
    );
    
    if (existing.length === 0) {
      return res.json({ success: false, error: '地址不存在或无权限' });
    }
    
    // 如果设为默认，先将其他地址设为非默认
    if (isDefault) {
      await pool.execute(
        'UPDATE addresses SET isDefault = 0 WHERE userId = ? AND id != ?',
        [userId, addressId]
      );
    }
    
    // 更新地址
    await pool.execute(
      'UPDATE addresses SET name = ?, phone = ?, province = ?, city = ?, district = ?, detail = ?, isDefault = ? WHERE id = ? AND userId = ?',
      [name, phone, province, city, district, detail, isDefault ? 1 : 0, addressId, userId]
    );
    
    // 获取更新后的地址
    const [rows] = await pool.execute(
      'SELECT * FROM addresses WHERE id = ?',
      [addressId]
    );
    
    res.json({
      success: true,
      address: rows[0]
    });
  } catch (error) {
    console.error('更新地址失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 删除地址
 * 请求方式：DELETE
 * 请求头：Authorization: Bearer <token>
 * 响应数据：{ success: true }
 */
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const addressId = req.params.id;
    
    // 检查地址是否属于当前用户
    const [existing] = await pool.execute(
      'SELECT * FROM addresses WHERE id = ? AND userId = ?',
      [addressId, userId]
    );
    
    if (existing.length === 0) {
      return res.json({ success: false, error: '地址不存在或无权限' });
    }
    
    // 删除地址
    await pool.execute(
      'DELETE FROM addresses WHERE id = ? AND userId = ?',
      [addressId, userId]
    );
    
    res.json({ success: true });
  } catch (error) {
    console.error('删除地址失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;
