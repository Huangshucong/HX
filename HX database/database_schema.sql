-- 鸿兴纺织电商系统 - 数据库表结构说明
-- 本文件仅用于展示，实际使用的数据库在 Navicat 中管理

-- ============================================
-- 1. 商品表 (products)
-- ============================================
CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL COMMENT '商品名称',
  price DECIMAL(10,2) NOT NULL COMMENT '商品价格',
  stock INT NOT NULL DEFAULT 0 COMMENT '库存数量',
  image VARCHAR(255) DEFAULT '#' COMMENT '商品图片',
  description TEXT COMMENT '商品描述',
  isHot TINYINT(1) DEFAULT 0 COMMENT '是否热销',
  isNew TINYINT(1) DEFAULT 0 COMMENT '是否新品',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- ============================================
-- 2. 买家秀表 (buyer_shows)
-- ============================================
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

-- ============================================
-- 3. 用户表 (users)
-- ============================================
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

-- ============================================
-- 4. 订单表 (orders)
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orderId VARCHAR(50) NOT NULL UNIQUE COMMENT '订单编号',
  userId INT NOT NULL COMMENT '用户ID',
  productId INT NOT NULL COMMENT '商品ID',
  quantity INT NOT NULL COMMENT '商品数量',
  price DECIMAL(10,2) NOT NULL COMMENT '单价',
  status VARCHAR(20) DEFAULT '待支付' COMMENT '订单状态',
  receiverName VARCHAR(100) DEFAULT '' COMMENT '收货人姓名',
  receiverPhone VARCHAR(20) DEFAULT '' COMMENT '收货人电话',
  receiverAddress VARCHAR(500) DEFAULT '' COMMENT '收货地址',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- ============================================
-- 5. 订单商品表 (order_items)
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orderId INT NOT NULL COMMENT '订单ID',
  productId INT NOT NULL COMMENT '商品ID',
  productName VARCHAR(255) NOT NULL COMMENT '商品名称',
  price DECIMAL(10,2) NOT NULL COMMENT '商品价格',
  quantity INT NOT NULL COMMENT '商品数量',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单商品表';

-- ============================================
-- 6. 地址表 (addresses)
-- ============================================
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

-- ============================================
-- 7. 聊天消息表 (chat_messages)
-- ============================================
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

-- ============================================
-- 数据库表关系说明
-- ============================================
-- users (用户表) 
--   ↓ 1:N
-- addresses (地址表) - 一个用户可以有多个收货地址
--
-- users (用户表)
--   ↓ 1:N
-- orders (订单表) - 一个用户可以有多个订单
--
-- products (商品表)
--   ↓ 1:N
-- orders (订单表) - 一个商品可以被多个订单购买
--
-- orders (订单表)
--   ↓ 1:N
-- order_items (订单商品表) - 一个订单可以包含多个商品
--
-- products (商品表)
--   ↓ 1:N
-- buyer_shows (买家秀表) - 一个商品可以有多个买家秀
--
-- users (用户表)
--   ↓ 1:N
-- buyer_shows (买家秀表) - 一个用户可以发布多个买家秀
--
-- users (用户表)
--   ↓ 1:N
-- chat_messages (聊天消息表) - 一个用户可以发送多条消息