const pool = require('./config/db');

async function checkImagePaths() {
  try {
    console.log('检查数据库中的图片路径...');
    
    // 获取所有商品
    const [products] = await pool.execute('SELECT id, name, image FROM products');
    console.log(`找到 ${products.length} 个商品:\n`);
    
    for (const product of products) {
      console.log(`ID: ${product.id}, 名称: ${product.name}`);
      console.log(`图片路径: "${product.image}"`);
      
      // 检查是否包含中文
      if (product.image && product.image.match(/[^\x00-\x7F]+/)) {
        console.log('⚠️  包含中文！');
      } else {
        console.log('✅ 正常');
      }
      console.log('');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('检查失败:', error);
    process.exit(1);
  }
}

checkImagePaths();
