#!/usr/bin/env node

/**
 * Shopify 商品 CSV 转 WooCommerce CSV 格式
 *
 * 使用方法：
 * 1. 安装依赖：npm install csv-parser csv-writer
 * 2. 运行：node convert-products.js products.csv
 */

const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const fs = require('fs');
const path = require('path');

const CONFIG = {
  inputFile: process.argv[2] || 'products-export.csv',
  outputFile: 'products-woocommerce.csv',
  imagesDir: './images' // 本地图片目录（如果已下载）
};

// WooCommerce CSV 字段
const WOOCOMMERCE_HEADERS = [
  { id: 'ID', title: 'ID' },
  { id: 'Type', title: 'Type' },
  { id: 'SKU', title: 'SKU' },
  { id: 'Name', title: 'Name' },
  { id: 'Published', title: 'Published' },
  { id: 'Short description', title: 'Short description' },
  { id: 'Description', title: 'Description' },
  { id: 'Categories', title: 'Categories' },
  { id: 'Tags', title: 'Tags' },
  { id: 'Images', title: 'Images' },
  { id: 'Regular price', title: 'Regular price' },
  { id: 'Sale price', title: 'Sale price' },
  { id: 'Tax class', title: 'Tax class' },
  { id: 'In stock?', title: 'In stock?' },
  { id: 'Stock', title: 'Stock' },
  { id: 'Backorders allowed?', title: 'Backorders allowed?' },
  { id: 'Sold individually?', title: 'Sold individually?' },
  { id: 'Weight (kg)', title: 'Weight (kg)' },
  { id: 'Allow customer reviews?', title: 'Allow customer reviews?' },
  { id: 'Meta: _product_url', title: 'Meta: _product_url' }
];

const products = [];
const productMap = new Map(); // 用于处理变体

/**
 * 清理 HTML 描述（提取简短描述）
 */
function extractShortDescription(html) {
  if (!html) return '';

  // 移除HTML标签，获取纯文本
  const text = html.replace(/<[^>]*>/g, ' ')
                   .replace(/\s+/g, ' ')
                   .trim();

  // 截取前150个字符
  return text.substring(0, 150) + (text.length > 150 ? '...' : '');
}

/**
 * 转换单个产品
 */
function convertProduct(shopifyRow) {
  const handle = shopifyRow['Handle'];
  const isVariant = shopifyRow['Variant SKU'] !== '';

  // 处理主产品
  if (!productMap.has(handle)) {
    const product = {
      'ID': '',
      'Type': 'simple', // 如果有变体会改为 variable
      'SKU': shopifyRow['Variant SKU'] || handle,
      'Name': shopifyRow['Title'],
      'Published': shopifyRow['Published'] === 'TRUE' ? '1' : '0',
      'Short description': extractShortDescription(shopifyRow['Body (HTML)']),
      'Description': shopifyRow['Body (HTML)'] || '',
      'Categories': shopifyRow['Type'] || '',
      'Tags': shopifyRow['Tags'] || '',
      'Images': shopifyRow['Image Src'] || '',
      'Regular price': shopifyRow['Variant Price'] || '',
      'Sale price': shopifyRow['Variant Compare At Price'] || '',
      'Tax class': '',
      'In stock?': '1',
      'Stock': '', // 不需要库存
      'Backorders allowed?': '0',
      'Sold individually?': '0',
      'Weight (kg)': shopifyRow['Variant Grams'] ? (parseFloat(shopifyRow['Variant Grams']) / 1000).toString() : '',
      'Allow customer reviews?': '1',
      'Meta: _product_url': ''
    };

    productMap.set(handle, {
      main: product,
      variants: [],
      images: [shopifyRow['Image Src']].filter(Boolean)
    });
  }

  // 收集所有图片
  if (shopifyRow['Image Src']) {
    const productData = productMap.get(handle);
    if (!productData.images.includes(shopifyRow['Image Src'])) {
      productData.images.push(shopifyRow['Image Src']);
    }
  }
}

/**
 * 读取并转换 CSV
 */
async function convertCSV() {
  return new Promise((resolve, reject) => {
    const rows = [];

    fs.createReadStream(CONFIG.inputFile)
      .pipe(csv())
      .on('data', (row) => {
        rows.push(row);
        convertProduct(row);
      })
      .on('end', () => {
        console.log(`✓ 读取 ${rows.length} 行数据`);
        console.log(`✓ 转换 ${productMap.size} 个产品`);

        // 整合图片
        const finalProducts = [];
        productMap.forEach((data, handle) => {
          // 合并所有图片
          data.main.Images = data.images.join(', ');
          finalProducts.push(data.main);
        });

        resolve(finalProducts);
      })
      .on('error', reject);
  });
}

/**
 * 写入 WooCommerce CSV
 */
async function writeWooCommerceCSV(products) {
  const csvWriter = createCsvWriter({
    path: CONFIG.outputFile,
    header: WOOCOMMERCE_HEADERS
  });

  await csvWriter.writeRecords(products);
  console.log(`✓ 已保存到: ${CONFIG.outputFile}`);
}

/**
 * 主函数
 */
async function main() {
  try {
    console.log('Shopify 到 WooCommerce 转换工具');
    console.log('='.repeat(50));
    console.log(`输入文件: ${CONFIG.inputFile}`);
    console.log(`输出文件: ${CONFIG.outputFile}`);
    console.log('='.repeat(50));

    if (!fs.existsSync(CONFIG.inputFile)) {
      throw new Error(`找不到输入文件: ${CONFIG.inputFile}`);
    }

    const products = await convertCSV();
    await writeWooCommerceCSV(products);

    console.log('\n转换完成！');
    console.log(`\n下一步：`);
    console.log(`1. 在 WordPress 安装 WooCommerce 插件`);
    console.log(`2. 进入 WooCommerce > Products > Import`);
    console.log(`3. 上传 ${CONFIG.outputFile}`);
    console.log(`4. 按照向导完成导入`);

  } catch (error) {
    console.error('错误:', error.message);
    process.exit(1);
  }
}

main();
