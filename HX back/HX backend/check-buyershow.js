const pool = require('./config/db');

async function checkBuyerShowImages() {
  try {
    console.log('检查买家秀图片数据...\n');
    
    const [rows] = await pool.execute(
      'SELECT id, userName, images, createdAt FROM buyer_shows ORDER BY createdAt DESC'
    );
    
    console.log(`找到 ${rows.length} 条买家秀记录:\n`);
    
    rows.forEach(show => {
      console.log(`ID: ${show.id}, 用户: ${show.userName}`);
      console.log(`图片字段: "${show.images}"`);
      console.log(`创建时间: ${show.createdAt}`);
      console.log('---');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('查询失败:', error);
    process.exit(1);
  }
}

checkBuyerShowImages();
