/**
 * 数据库连接配置
 * 使用mysql2直接连接MySQL数据库
 */

const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',           // 请修改为实际的数据库用户名
  password: 'root',   // 请修改为实际的数据库密码
  database: 'hx_textile', // 数据库名称
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// 创建连接池
const pool = mysql.createPool(dbConfig);

// 测试连接
pool.getConnection()
  .then(connection => {
    console.log('数据库连接成功！');
    connection.release();
  })
  .catch(err => {
    console.error('数据库连接失败:', err.message);
  });

module.exports = pool;