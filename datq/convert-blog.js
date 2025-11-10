#!/usr/bin/env node

/**
 * Shopify 博客文章转 WordPress WXR 格式
 *
 * 使用方法：
 * 1. 安装依赖：npm install csv-parser xml2js
 * 2. 运行：node convert-blog.js blog-posts.csv
 */

const csv = require('csv-parser');
const fs = require('fs');
const xml2js = require('xml2js');

const CONFIG = {
  inputFile: process.argv[2] || 'blog-posts.csv',
  outputFile: 'wordpress-posts.xml',
  siteUrl: 'https://taoismsect.com', // 原网站 URL
  author: 'admin' // 默认作者
};

const posts = [];

/**
 * 转义 XML 特殊字符
 */
function escapeXml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
}

/**
 * 转换为 WordPress 发布状态
 */
function getPostStatus(published) {
  return published === 'TRUE' ? 'publish' : 'draft';
}

/**
 * 解析标签
 */
function parseTags(tagsString) {
  if (!tagsString) return [];
  return tagsString.split(',').map(tag => tag.trim()).filter(Boolean);
}

/**
 * 读取博客文章 CSV
 */
async function readBlogPosts() {
  return new Promise((resolve, reject) => {
    fs.createReadStream(CONFIG.inputFile)
      .pipe(csv())
      .on('data', (row) => {
        posts.push({
          title: row['Title'] || '',
          content: row['Body (HTML)'] || '',
          author: row['Author'] || CONFIG.author,
          published: getPostStatus(row['Published']),
          publishedAt: row['Published At'] || new Date().toISOString(),
          tags: parseTags(row['Tags']),
          handle: row['Handle'] || '',
          summary: row['Summary'] || ''
        });
      })
      .on('end', () => {
        console.log(`✓ 读取 ${posts.length} 篇文章`);
        resolve(posts);
      })
      .on('error', reject);
  });
}

/**
 * 生成 WordPress WXR XML
 */
function generateWXR(posts) {
  const items = posts.map((post, index) => {
    const postId = index + 1;
    const postDate = new Date(post.publishedAt);
    const postDateStr = postDate.toISOString().replace('T', ' ').substring(0, 19);

    // 构建分类/标签
    const categories = post.tags.map(tag =>
      `        <category domain="post_tag" nicename="${escapeXml(tag.toLowerCase().replace(/\s+/g, '-'))}"><![CDATA[${tag}]]></category>`
    ).join('\n');

    return `    <item>
        <title><![CDATA[${post.title}]]></title>
        <link>${CONFIG.siteUrl}/blogs/news/${post.handle}</link>
        <pubDate>${postDate.toUTCString()}</pubDate>
        <dc:creator><![CDATA[${post.author}]]></dc:creator>
        <description><![CDATA[${post.summary}]]></description>
        <content:encoded><![CDATA[${post.content}]]></content:encoded>
        <excerpt:encoded><![CDATA[${post.summary}]]></excerpt:encoded>
        <wp:post_id>${postId}</wp:post_id>
        <wp:post_date><![CDATA[${postDateStr}]]></wp:post_date>
        <wp:post_date_gmt><![CDATA[${postDateStr}]]></wp:post_date_gmt>
        <wp:post_modified><![CDATA[${postDateStr}]]></wp:post_modified>
        <wp:post_modified_gmt><![CDATA[${postDateStr}]]></wp:post_modified_gmt>
        <wp:comment_status><![CDATA[open]]></wp:comment_status>
        <wp:ping_status><![CDATA[open]]></wp:ping_status>
        <wp:post_name><![CDATA[${post.handle}]]></wp:post_name>
        <wp:status><![CDATA[${post.published}]]></wp:status>
        <wp:post_parent>0</wp:post_parent>
        <wp:menu_order>0</wp:menu_order>
        <wp:post_type><![CDATA[post]]></wp:post_type>
        <wp:post_password><![CDATA[]]></wp:post_password>
        <wp:is_sticky>0</wp:is_sticky>
${categories}
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
    xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
    xmlns:content="http://purl.org/rss/1.0/modules/content/"
    xmlns:wfw="http://wellformedweb.org/CommentAPI/"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:wp="http://wordpress.org/export/1.2/">
  <channel>
    <title>Shopify Blog Export</title>
    <link>${CONFIG.siteUrl}</link>
    <description>Exported from Shopify</description>
    <pubDate>${new Date().toUTCString()}</pubDate>
    <language>en-US</language>
    <wp:wxr_version>1.2</wp:wxr_version>
    <wp:base_site_url>${CONFIG.siteUrl}</wp:base_site_url>
    <wp:base_blog_url>${CONFIG.siteUrl}</wp:base_blog_url>

${items}

  </channel>
</rss>`;
}

/**
 * 主函数
 */
async function main() {
  try {
    console.log('Shopify 博客到 WordPress 转换工具');
    console.log('='.repeat(50));
    console.log(`输入文件: ${CONFIG.inputFile}`);
    console.log(`输出文件: ${CONFIG.outputFile}`);
    console.log('='.repeat(50));

    if (!fs.existsSync(CONFIG.inputFile)) {
      throw new Error(`找不到输入文件: ${CONFIG.inputFile}`);
    }

    await readBlogPosts();

    const wxr = generateWXR(posts);
    fs.writeFileSync(CONFIG.outputFile, wxr, 'utf8');

    console.log(`✓ 已保存到: ${CONFIG.outputFile}`);
    console.log('\n转换完成！');
    console.log(`\n下一步：`);
    console.log(`1. 登录 WordPress 管理后台`);
    console.log(`2. 进入 Tools > Import`);
    console.log(`3. 选择 "WordPress" 导入器`);
    console.log(`4. 上传 ${CONFIG.outputFile}`);
    console.log(`5. 按照向导完成导入`);

  } catch (error) {
    console.error('错误:', error.message);
    process.exit(1);
  }
}

main();
