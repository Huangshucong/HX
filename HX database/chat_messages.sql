-- 聊天记录表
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

-- 添加索引
CREATE INDEX idx_userId ON chat_messages(userId);
CREATE INDEX idx_type ON chat_messages(type);
CREATE INDEX idx_createdAt ON chat_messages(createdAt);