const pool = require('./config/db');

async function fixImagePaths() {
  try {
    console.log('开始修复图片路径...');
    
    // 获取所有商品
    const [products] = await pool.execute('SELECT id, image FROM products');
    console.log(`找到 ${products.length} 个商品`);
    
    for (const product of products) {
      const { id, image } = product;
      
      // 检查是否包含中文（非ASCII字符）
      if (image && image.match(/[^\x00-\x7F]+/)) {
        const newImage = `/images/productlist/${id}.jpg`;
        console.log(`修复商品 ${id}: "${image}" -> "${newImage}"`);
        
        // 更新数据库
        await pool.execute(
          'UPDATE products SET image = ? WHERE id = ?',
          [newImage, id]
        );
      }
    }
    
    console.log('图片路径修复完成！');
    process.exit(0);
  } catch (error) {
    console.error('修复失败:', error);
    process.exit(1);
  }
}

fixImagePaths();
