const pool = require('./config/db');

async function testAPI() {
  try {
    console.log('测试商品API返回的数据...\n');
    
    // 获取所有商品
    const [rows] = await pool.execute(
      'SELECT * FROM products ORDER BY id ASC'
    );
    
    console.log('商品列表:');
    rows.forEach(product => {
      console.log(`ID: ${product.id}, 名称: ${product.name}`);
      console.log(`  原始图片路径: "${product.image}"`);
      
      // 模拟后端处理逻辑
      let image = product.image;
      if (image && image.match(/[^\x00-\x7F]+/)) {
        image = `/images/productlist/${product.id}.jpg`;
        console.log(`  处理后路径: "${image}" (包含中文，已转换)`);
      } else {
        console.log(`  处理后路径: "${image}" (正常)`);
      }
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('测试失败:', error);
    process.exit(1);
  }
}

testAPI();
