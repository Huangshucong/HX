/**
 * 数据库初始化脚本
 * 用于创建缺失的表结构
 */

const pool = require('./config/db');

async function initDatabase() {
  try {
    console.log('开始初始化数据库...');
    
    // 创建商品表
    const createProductsTable = `
      CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL COMMENT '商品名称',
        price DECIMAL(10, 2) NOT NULL COMMENT '商品价格',
        stock INT NOT NULL DEFAULT 0 COMMENT '库存数量',
        image VARCHAR(255) DEFAULT '#' COMMENT '商品图片',
        description TEXT COMMENT '商品描述',
        isHot TINYINT(1) DEFAULT 0 COMMENT '是否热销',
        isNew TINYINT(1) DEFAULT 0 COMMENT '是否新品',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';
    `;
    
    await pool.execute(createProductsTable);
    console.log('创建商品表成功');
    
    // 创建买家秀表
    const createBuyerShowsTable = `
      CREATE TABLE IF NOT EXISTS buyer_shows (
        id INT PRIMARY KEY AUTO_INCREMENT,
        userId INT NOT NULL COMMENT '用户ID',
        userName VARCHAR(100) NOT NULL COMMENT '用户名',
        productId INT NOT NULL COMMENT '商品ID',
        productName VARCHAR(255) NOT NULL COMMENT '商品名称',
        content TEXT NOT NULL COMMENT '评论内容',
        image VARCHAR(255) DEFAULT '#' COMMENT '图片地址',
        rating INT DEFAULT 5 COMMENT '评分',
        isTop TINYINT(1) DEFAULT 0 COMMENT '是否置顶',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='买家秀表';
    `;
    
    await pool.execute(createBuyerShowsTable);
    console.log('创建买家秀表成功');
    
    // 创建用户表
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL COMMENT '用户名',
        phone VARCHAR(20) NOT NULL UNIQUE COMMENT '手机号',
        password VARCHAR(255) NOT NULL COMMENT '密码',
        avatar VARCHAR(255) DEFAULT '#' COMMENT '头像',
        role ENUM('user', 'admin') DEFAULT 'user' COMMENT '角色',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
    `;
    
    await pool.execute(createUsersTable);
    console.log('创建用户表成功');
    
    // 创建订单表
    const createOrdersTable = `
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        orderId VARCHAR(50) NOT NULL UNIQUE COMMENT '订单编号',
        userId INT NOT NULL COMMENT '用户ID',
        productId INT NOT NULL COMMENT '商品ID',
        quantity INT NOT NULL COMMENT '商品数量',
        price DECIMAL(10, 2) NOT NULL COMMENT '单价',
        status VARCHAR(20) DEFAULT '待支付' COMMENT '订单状态',
        receiverName VARCHAR(100) DEFAULT '' COMMENT '收货人姓名',
        receiverPhone VARCHAR(20) DEFAULT '' COMMENT '收货人电话',
        receiverAddress VARCHAR(500) DEFAULT '' COMMENT '收货地址',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';
    `;
    
    await pool.execute(createOrdersTable);
    console.log('创建订单表成功');
    
    // 创建订单商品表
    const createOrderItemsTable = `
      CREATE TABLE IF NOT EXISTS order_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        orderId INT NOT NULL COMMENT '订单ID',
        productId INT NOT NULL COMMENT '商品ID',
        productName VARCHAR(255) NOT NULL COMMENT '商品名称',
        price DECIMAL(10, 2) NOT NULL COMMENT '商品价格',
        quantity INT NOT NULL COMMENT '商品数量',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单商品表';
    `;
    
    await pool.execute(createOrderItemsTable);
    console.log('创建订单商品表成功');
    
    // 创建地址表
    const createAddressesTable = `
      CREATE TABLE IF NOT EXISTS addresses (
        id INT PRIMARY KEY AUTO_INCREMENT,
        userId INT NOT NULL COMMENT '用户ID',
        name VARCHAR(100) NOT NULL COMMENT '收货人姓名',
        phone VARCHAR(20) NOT NULL COMMENT '手机号',
        province VARCHAR(100) NOT NULL COMMENT '省份',
        city VARCHAR(100) NOT NULL COMMENT '城市',
        district VARCHAR(100) NOT NULL COMMENT '区县',
        detail VARCHAR(255) NOT NULL COMMENT '详细地址',
        isDefault TINYINT(1) DEFAULT 0 COMMENT '是否默认',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地址表';
    `;
    
    await pool.execute(createAddressesTable);
    console.log('创建地址表成功');
    
    // 创建聊天消息表
    const createChatMessagesTable = `
      CREATE TABLE IF NOT EXISTS chat_messages (
        id INT PRIMARY KEY AUTO_INCREMENT,
        userId INT NOT NULL COMMENT '用户ID',
        userName VARCHAR(100) NOT NULL COMMENT '用户名',
        content TEXT NOT NULL COMMENT '消息内容',
        type ENUM('user', 'admin') NOT NULL DEFAULT 'user' COMMENT '消息类型：user-用户消息，admin-管理员回复',
        isRead BOOLEAN DEFAULT FALSE COMMENT '是否已读',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='聊天记录表';
    `;
    
    await pool.execute(createChatMessagesTable);
    console.log('创建聊天消息表成功');
    
    // 插入默认数据
    await insertDefaultData(pool);
    
    console.log('数据库初始化完成！');
  } catch (error) {
    console.error('数据库初始化失败:', error.message);
  } finally {
    // 关闭连接池
    await pool.end();
  }
}

// 插入默认数据
async function insertDefaultData(pool) {
  try {
    // 检查是否已有商品数据
    const [productRows] = await pool.execute('SELECT COUNT(*) as count FROM products');
    if (productRows[0].count === 0) {
      // 插入默认商品
      const defaultProducts = [
        {
          name: '法兰绒面料',
          price: 59.9,
          stock: 1000,
          description: '柔软舒适，保暖性好，适合制作冬季服装',
          isHot: 1,
          isNew: 1
        },
        {
          name: '德绒面料',
          price: 79.9,
          stock: 800,
          description: '高保暖性，透气排汗，适合制作保暖内衣',
          isHot: 1,
          isNew: 0
        },
        {
          name: '纯棉面料',
          price: 39.9,
          stock: 1500,
          description: '天然舒适，透气性好，适合制作夏季服装',
          isHot: 0,
          isNew: 0
        },
        {
          name: '丝绸面料',
          price: 129.9,
          stock: 500,
          description: '奢华质感，光泽度高，适合制作高档服装',
          isHot: 0,
          isNew: 1
        }
      ];
      
      for (const product of defaultProducts) {
        await pool.execute(
          'INSERT INTO products (name, price, stock, description, isHot, isNew, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
          [product.name, product.price, product.stock, product.description, product.isHot, product.isNew]
        );
      }
      console.log('插入默认商品数据成功');
    }
    
    // 检查是否已有买家秀数据
    const [buyerShowRows] = await pool.execute('SELECT COUNT(*) as count FROM buyer_shows');
    if (buyerShowRows[0].count === 0) {
      // 插入默认买家秀
      const defaultBuyerShows = [
        {
          userId: 1,
          userName: '张小姐',
          productId: 1,
          productName: '法兰绒面料',
          content: '面料质量很好，手感柔软，颜色也很正，非常满意！',
          rating: 5
        },
        {
          userId: 2,
          userName: '李先生',
          productId: 2,
          productName: '德绒面料',
          content: '德绒面料保暖性很好，冬天穿着很舒服，推荐购买！',
          rating: 5
        }
      ];
      
      for (const show of defaultBuyerShows) {
        await pool.execute(
          'INSERT INTO buyer_shows (userId, userName, productId, productName, content, rating, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
          [show.userId, show.userName, show.productId, show.productName, show.content, show.rating]
        );
      }
      console.log('插入默认买家秀数据成功');
    }
    
    // 检查是否已有管理员账号
    const [userRows] = await pool.execute('SELECT COUNT(*) as count FROM users WHERE role = ?', ['admin']);
    if (userRows[0].count === 0) {
      // 插入默认管理员账号
      await pool.execute(
        'INSERT INTO users (name, phone, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
        ['管理员', '12345678901', 'admin123', 'admin']
      );
      console.log('插入默认管理员账号成功');
    }
  } catch (error) {
    console.error('插入默认数据失败:', error.message);
  }
}

// 执行初始化
initDatabase();