const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your-secret-key'; // JWT密钥，应与user.js中的一致

/**
 * 验证JWT令牌的中间件
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ success: false, error: '未提供认证令牌' });
  }
  
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, error: '认证令牌格式错误' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, error: '令牌无效或已过期' });
  }
}

module.exports = { authenticateToken };
