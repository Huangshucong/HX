const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your-secret-key'; // JWT密钥

/**
 * 用户登录/注册
 * 对应前端：登录页面 login.js
 * 请求方式：POST
 * 请求参数：{ phone: '手机号' }
 * 响应数据：{ success: true, token: 'JWT令牌', user: { id, name, phone, avatar } }
 */
router.post('/login', async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.json({ success: false, error: '手机号不能为空' });
    }
    
    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return res.json({ success: false, error: '手机号格式不正确' });
    }
    
    // 查找用户
    const [rows] = await pool.execute('SELECT * FROM users WHERE phone = ?', [phone]);
    let user = rows[0];
    
    if (!user) {
      // 用户不存在，创建新用户
      const name = '用户' + phone.slice(-4);
      const [result] = await pool.execute(
        'INSERT INTO users (name, phone, avatar, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW())',
        [name, phone, '#']
      );
      user = {
        id: result.insertId,
        name: name,
        phone: phone,
        avatar: '#'
      };
      console.log('创建新用户:', user.id);
    } else {
      console.log('用户已存在:', user.id);
    }
    
    // 生成JWT令牌
    const token = jwt.sign(
      { id: user.id, phone: user.phone },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      token: token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取用户信息
 * 对应前端：我的页面 mine.js
 * 请求方式：GET
 * 请求头：Authorization: Bearer <token>
 * 响应数据：{ success: true, user: { id, name, phone, avatar } }
 */
router.get('/info', async (req, res) => {
  try {
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.json({ success: false, error: '未提供认证令牌' });
    }
    
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.json({ success: false, error: '认证令牌格式错误' });
    }
    
    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 查询用户信息
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [decoded.id]);
    const user = rows[0];
    
    if (!user) {
      return res.json({ success: false, error: '用户不存在' });
    }
    
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.json({ success: false, error: '无效的认证令牌' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.json({ success: false, error: '认证令牌已过期' });
    }
    res.json({ success: false, error: error.message });
  }
});

/**
 * 更新用户信息
 * 对应前端：我的页面 mine.js
 * 请求方式：PUT
 * 请求头：Authorization: Bearer <token>
 * 请求参数：{ name: '新昵称' }
 * 响应数据：{ success: true, user: { id, name, phone, avatar } }
 */
router.put('/info', async (req, res) => {
  try {
    const { name } = req.body;
    
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.json({ success: false, error: '未提供认证令牌' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 更新用户信息
    await pool.execute(
      'UPDATE users SET name = ?, updatedAt = NOW() WHERE id = ?',
      [name, decoded.id]
    );
    
    // 查询更新后的用户信息
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [decoded.id]);
    const user = rows[0];
    
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;