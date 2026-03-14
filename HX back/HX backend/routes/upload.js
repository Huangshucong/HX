const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置存储
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // 生成唯一文件名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, 'image-' + uniqueSuffix + ext);
  }
});

// 文件过滤器
const fileFilter = (req, file, cb) => {
  // 只允许图片文件
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传图片文件'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 限制5MB
  }
});

/**
 * 上传单张图片
 * 请求方式：POST
 * 请求参数：file (图片文件)
 * 响应数据：{ success: true, url: '/uploads/xxx.jpg' }
 */
router.post('/', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.json({ success: false, error: '没有上传文件' });
    }

    // 返回图片URL
    const imageUrl = '/uploads/' + req.file.filename;
    
    res.json({
      success: true,
      url: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('上传图片失败:', error);
    res.json({ success: false, error: error.message });
  }
});

/**
 * 上传多张图片
 * 请求方式：POST /api/upload/multiple
 * 请求参数：files (图片文件数组)
 * 响应数据：{ success: true, urls: ['/uploads/xxx.jpg', ...] }
 */
router.post('/multiple', upload.array('files', 6), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.json({ success: false, error: '没有上传文件' });
    }

    // 返回图片URL数组
    const imageUrls = req.files.map(file => '/uploads/' + file.filename);
    
    res.json({
      success: true,
      urls: imageUrls,
      filenames: req.files.map(file => file.filename)
    });
  } catch (error) {
    console.error('上传多张图片失败:', error);
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;
