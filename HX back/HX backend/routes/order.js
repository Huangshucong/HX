const express = require('express');
const router = express.Router();
const pool = require('../config/db');

/**
 * 获取所有订单（管理员）
 * 对应前端：后台订单管理 admin-order.js
 * 请求方式：GET
 * 请求参数：/api/order
 * 响应数据：{ success: true, orders: [{ id, orderId, userId, productId, quantity, price, status, createdAt }] }
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT o.*, p.name as productName, p.image as productImage, u.name as userName FROM orders o LEFT JOIN products p ON o.productId = p.id LEFT JOIN users u ON o.userId = u.id ORDER BY o.createdAt DESC'
    );

    // 处理图片路径：将中文文件名转换为数字路径
    const orders = rows.map(order => {
      let productImage = order.productImage;
      // 检查是否包含中文（非ASCII字符）
      if (productImage && productImage.match(/[^\x00-\x7F]+/)) {
        // 如果是中文文件名，使用数字路径
        productImage = `/images/productlist/${order.productId}.jpg`;
      }
      
      return {
        ...order,
        productImage: productImage
      };
    });

    res.json({
      success: true,
      orders: orders
    });
  } catch (error) {
    console.error('获取所有订单失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 创建订单
 * 对应前端：订单页面 order.js、购物车页面 cart.js
 * 请求方式：POST
 * 请求参数：{ userId, productId, quantity, price, receiverName, receiverPhone, receiverAddress }
 * 响应数据：{ success: true, order: { id, orderId, userId, productId, quantity, price, status, createdAt } }
 */
router.post('/', async (req, res) => {
  try {
    const { userId, productId, quantity, price, receiverName, receiverPhone, receiverAddress } = req.body;

    if (!userId || !productId || !quantity) {
      return res.json({ success: false, error: '订单信息不完整' });
    }

    // 检查商品库存
    const [productRows] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    );
    
    if (productRows.length === 0) {
      return res.json({ success: false, error: '商品不存在' });
    }

    const product = productRows[0];

    if (product.stock < quantity) {
      return res.json({ success: false, error: '商品库存不足' });
    }

    // 生成订单号
    const date = new Date();
    const dateStr = date.getFullYear().toString() +
                   (date.getMonth() + 1).toString().padStart(2, '0') +
                   date.getDate().toString().padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const orderId = 'HX' + dateStr + randomNum;

    // 创建订单
    const [result] = await pool.execute(
      'INSERT INTO orders (orderId, userId, productId, quantity, price, status, receiverName, receiverPhone, receiverAddress, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [orderId, userId, productId, quantity, price || 0.01, '待支付', receiverName || '', receiverPhone || '', receiverAddress || '']
    );

    // 减少商品库存
    await pool.execute(
      'UPDATE products SET stock = stock - ?, updatedAt = NOW() WHERE id = ?',
      [quantity, productId]
    );

    // 查询创建的订单
    const [orderRows] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [result.insertId]
    );

    res.json({
      success: true,
      order: orderRows[0]
    });
  } catch (error) {
    console.error('创建订单失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取用户订单列表
 * 对应前端：订单列表页面 order-list.js
 * 请求方式：GET
 * 请求参数：/api/order/user/:userId
 * 响应数据：{ success: true, orders: [{ id, orderId, userId, productId, quantity, price, status, createdAt }] }
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await pool.execute(
      'SELECT o.*, p.name as productName, p.image as productImage FROM orders o LEFT JOIN products p ON o.productId = p.id WHERE o.userId = ? ORDER BY o.createdAt DESC',
      [userId]
    );

    // 处理图片路径：将中文文件名转换为数字路径
    const orders = rows.map(order => {
      let productImage = order.productImage;
      // 检查是否包含中文（非ASCII字符）
      if (productImage && productImage.match(/[^\x00-\x7F]+/)) {
        // 如果是中文文件名，使用数字路径
        productImage = `/images/productlist/${order.productId}.jpg`;
      }
      
      return {
        ...order,
        productImage: productImage
      };
    });

    res.json({
      success: true,
      orders: orders
    });
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 获取订单详情
 * 对应前端：订单详情页面
 * 请求方式：GET
 * 请求参数：/api/order/:id
 * 响应数据：{ success: true, order: { id, orderId, userId, productId, quantity, price, status, createdAt } }
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.execute(
      'SELECT o.*, p.name as productName, p.image as productImage FROM orders o LEFT JOIN products p ON o.productId = p.id WHERE o.id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.json({ success: false, error: '订单不存在' });
    }

    // 处理图片路径：将中文文件名转换为数字路径
    const order = rows[0];
    let productImage = order.productImage;
    // 检查是否包含中文（非ASCII字符）
    if (productImage && productImage.match(/[^\x00-\x7F]+/)) {
      // 如果是中文文件名，使用数字路径
      productImage = `/images/productlist/${order.productId}.jpg`;
    }

    res.json({
      success: true,
      order: {
        ...order,
        productImage: productImage
      }
    });
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 更新订单状态
 * 对应前端：后台管理功能
 * 请求方式：PUT
 * 请求参数：/api/order/:id
 * 请求体：{ status }
 * 响应数据：{ success: true, order: { id, orderId, status } }
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 检查订单是否存在（支持用 orderId 或 id 查询）
    let existingRows;
    // 尝试用 orderId 查询（HX开头的订单号）
    if (id.startsWith('HX')) {
      [existingRows] = await pool.execute(
        'SELECT * FROM orders WHERE orderId = ?',
        [id]
      );
    } else {
      // 用自增id查询
      [existingRows] = await pool.execute(
        'SELECT * FROM orders WHERE id = ?',
        [id]
      );
    }

    if (existingRows.length === 0) {
      return res.json({ success: false, error: '订单不存在' });
    }

    const order = existingRows[0];

    // 更新订单状态
    if (id.startsWith('HX')) {
      await pool.execute(
        'UPDATE orders SET status = ?, updatedAt = NOW() WHERE orderId = ?',
        [status, id]
      );
    } else {
      await pool.execute(
        'UPDATE orders SET status = ?, updatedAt = NOW() WHERE id = ?',
        [status, id]
      );
    }

    // 如果状态变更为"已付款"，创建通知给管理员
    if (status === '已付款' && order.status !== '已付款') {
      // 查询商品名称
      const [productRows] = await pool.execute(
        'SELECT name FROM products WHERE id = ?',
        [order.productId]
      );
      
      const productName = productRows.length > 0 ? productRows[0].name : '未知商品';
      const message = `订单 ${order.orderId} 已支付，用户：${order.receiverName || '未知'}，商品：${productName}，金额：¥${order.price}`;
      
      // 创建系统通知消息
      await pool.execute(
        'INSERT INTO chat_messages (userId, userName, content, type, isRead, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        [order.userId, '系统通知', message, 'system', false]
      );
    }

    res.json({
      success: true,
      order: { ...order, status }
    });
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 取消订单/删除订单
 * 对应前端：订单管理功能
 * 请求方式：DELETE
 * 请求参数：/api/order/:id
 * 响应数据：{ success: true, message: '订单删除成功' }
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 检查订单是否存在（支持用 orderId 或 id 查询）
    let existingRows;
    let deleteQuery;
    let queryParam;
    
    if (id.startsWith('HX')) {
      // 用 orderId 查询
      [existingRows] = await pool.execute(
        'SELECT * FROM orders WHERE orderId = ?',
        [id]
      );
      deleteQuery = 'DELETE FROM orders WHERE orderId = ?';
      queryParam = id;
    } else {
      // 用自增id查询
      [existingRows] = await pool.execute(
        'SELECT * FROM orders WHERE id = ?',
        [id]
      );
      deleteQuery = 'DELETE FROM orders WHERE id = ?';
      queryParam = id;
    }

    if (existingRows.length === 0) {
      return res.json({ success: false, error: '订单不存在' });
    }

    const order = existingRows[0];

    // 恢复商品库存
    await pool.execute(
      'UPDATE products SET stock = stock + ?, updatedAt = NOW() WHERE id = ?',
      [order.quantity, order.productId]
    );

    // 删除订单
    await pool.execute(deleteQuery, [queryParam]);

    res.json({
      success: true,
      message: '订单删除成功'
    });
  } catch (error) {
    console.error('删除订单失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;