const express = require('express');
const router = express.Router();
const pool = require('../config/db');

/**
 * 获取聊天消息列表
 * 对应前端：管理员消息管理页面
 * 请求方式：GET
 * 响应数据：{ success: true, messages: [{ id, userId, userName, content, type, isRead, createdAt }] }
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM chat_messages ORDER BY createdAt DESC'
    );
    
    res.json({
      success: true,
      messages: rows
    });
  } catch (error) {
    console.error('获取消息列表失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取用户消息列表
 * 对应前端：咨询页面
 * 请求方式：GET
 * 请求参数：/api/chat/user/:userId
 * 响应数据：{ success: true, messages: [...] }
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const [rows] = await pool.execute(
      'SELECT * FROM chat_messages WHERE userId = ? ORDER BY createdAt ASC',
      [userId]
    );
    
    res.json({
      success: true,
      messages: rows
    });
  } catch (error) {
    console.error('获取用户消息失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 添加聊天消息
 * 对应前端：咨询页面（用户发送）、管理员页面（管理员回复）
 * 请求方式：POST
 * 请求参数：{ userId, userName, content, type }
 * 响应数据：{ success: true, message: { id, userId, userName, content, type, createdAt } }
 */
router.post('/', async (req, res) => {
  try {
    const { userId, userName, content, type } = req.body;
    
    if (!userId || !userName || !content || !type) {
      return res.json({ success: false, error: '消息信息不完整' });
    }
    
    const [result] = await pool.execute(
      'INSERT INTO chat_messages (userId, userName, content, type, isRead, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
      [userId, userName, content, type, type === 'user' ? false : true]
    );
    
    const [rows] = await pool.execute(
      'SELECT * FROM chat_messages WHERE id = ?',
      [result.insertId]
    );
    
    res.json({
      success: true,
      message: rows[0]
    });
  } catch (error) {
    console.error('添加消息失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 标记消息为已读
 * 对应前端：管理员消息管理页面
 * 请求方式：PUT
 * 请求参数：/api/chat/:id/read
 * 响应数据：{ success: true, message: '标记成功' }
 */
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.execute(
      'UPDATE chat_messages SET isRead = TRUE, updatedAt = NOW() WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      message: '标记成功'
    });
  } catch (error) {
    console.error('标记消息失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 删除消息
 * 对应前端：管理员消息管理页面
 * 请求方式：DELETE
 * 请求参数：/api/chat/:id
 * 响应数据：{ success: true, message: '删除成功' }
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.execute('DELETE FROM chat_messages WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除消息失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;