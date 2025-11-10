#!/usr/bin/env node

/**
 * Shopify 图片批量下载脚本
 *
 * 使用方法：
 * 1. 安装依赖：npm install axios csv-parser fs-extra
 * 2. 运行：node download-images.js products.csv
 */

const axios = require('axios');
const csv = require('csv-parser');
const fs = require('fs-extra');
const path = require('path');
const { URL } = require('url');

// 配置
const CONFIG = {
  // CSV 文件路径
  csvFile: process.argv[2] || 'products.csv',
  // 图片保存目录
  outputDir: './images',
  // 并发下载数
  concurrency: 5,
  // 超时时间（毫秒）
  timeout: 30000
};

// 创建输出目录
fs.ensureDirSync(CONFIG.outputDir);

// 存储图片URL
const imageUrls = new Set();

/**
 * 从CSV读取图片URL
 */
async function readImageUrls() {
  return new Promise((resolve, reject) => {
    const urls = [];

    fs.createReadStream(CONFIG.csvFile)
      .pipe(csv())
      .on('data', (row) => {
        // 商品主图
        if (row['Image Src']) {
          urls.push(row['Image Src']);
        }

        // 额外图片（可能在其他列）
        for (let i = 2; i <= 10; i++) {
          const imgField = row[`Image ${i} Src`];
          if (imgField) {
            urls.push(imgField);
          }
        }
      })
      .on('end', () => {
        console.log(`✓ 从CSV读取到 ${urls.length} 个图片链接`);
        resolve(urls);
      })
      .on('error', reject);
  });
}

/**
 * 下载单个图片
 */
async function downloadImage(url, retries = 3) {
  try {
    const urlObj = new URL(url);
    const filename = path.basename(urlObj.pathname);
    const filepath = path.join(CONFIG.outputDir, filename);

    // 如果文件已存在，跳过
    if (await fs.pathExists(filepath)) {
      console.log(`⊘ 跳过已存在: ${filename}`);
      return { success: true, cached: true };
    }

    // 下载图片
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      timeout: CONFIG.timeout
    });

    // 保存文件
    const writer = fs.createWriteStream(filepath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        console.log(`✓ 下载成功: ${filename}`);
        resolve({ success: true, cached: false });
      });
      writer.on('error', reject);
    });

  } catch (error) {
    if (retries > 0) {
      console.log(`⚠ 重试下载: ${url} (剩余 ${retries} 次)`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return downloadImage(url, retries - 1);
    } else {
      console.error(`✗ 下载失败: ${url}`, error.message);
      return { success: false, error: error.message };
    }
  }
}

/**
 * 批量下载（控制并发）
 */
async function downloadAll(urls) {
  const uniqueUrls = [...new Set(urls)].filter(url => url && url.startsWith('http'));
  console.log(`\n开始下载 ${uniqueUrls.length} 个唯一图片...\n`);

  const results = {
    total: uniqueUrls.length,
    success: 0,
    cached: 0,
    failed: 0,
    errors: []
  };

  // 分批处理
  for (let i = 0; i < uniqueUrls.length; i += CONFIG.concurrency) {
    const batch = uniqueUrls.slice(i, i + CONFIG.concurrency);
    const promises = batch.map(url => downloadImage(url));
    const batchResults = await Promise.all(promises);

    batchResults.forEach((result, index) => {
      if (result.success) {
        if (result.cached) {
          results.cached++;
        } else {
          results.success++;
        }
      } else {
        results.failed++;
        results.errors.push({
          url: batch[index],
          error: result.error
        });
      }
    });

    console.log(`\n进度: ${Math.min(i + CONFIG.concurrency, uniqueUrls.length)}/${uniqueUrls.length}\n`);
  }

  return results;
}

/**
 * 主函数
 */
async function main() {
  try {
    console.log('Shopify 图片下载工具');
    console.log('='.repeat(50));
    console.log(`CSV 文件: ${CONFIG.csvFile}`);
    console.log(`输出目录: ${CONFIG.outputDir}`);
    console.log(`并发数: ${CONFIG.concurrency}`);
    console.log('='.repeat(50));

    // 检查CSV文件
    if (!await fs.pathExists(CONFIG.csvFile)) {
      throw new Error(`CSV文件不存在: ${CONFIG.csvFile}`);
    }

    // 读取图片URL
    const urls = await readImageUrls();

    // 下载图片
    const results = await downloadAll(urls);

    // 输出结果
    console.log('\n' + '='.repeat(50));
    console.log('下载完成！');
    console.log('='.repeat(50));
    console.log(`总计: ${results.total}`);
    console.log(`成功: ${results.success}`);
    console.log(`已存在: ${results.cached}`);
    console.log(`失败: ${results.failed}`);

    if (results.errors.length > 0) {
      console.log('\n失败列表:');
      results.errors.forEach(({ url, error }) => {
        console.log(`  - ${url}: ${error}`);
      });

      // 保存错误日志
      const errorLog = path.join(CONFIG.outputDir, 'errors.json');
      await fs.writeJson(errorLog, results.errors, { spaces: 2 });
      console.log(`\n错误日志已保存: ${errorLog}`);
    }

  } catch (error) {
    console.error('错误:', error.message);
    process.exit(1);
  }
}

// 运行
main();
