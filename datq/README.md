# Shopify 到 WordPress 迁移工具包

这个工具包帮助你将 Shopify 网站的内容（商品和博客文章）迁移到 WordPress/WooCommerce。

## 📋 迁移流程总览

```
Shopify 导出数据
    ↓
下载图片 + 转换格式
    ↓
导入到 WordPress
```

## 🚀 快速开始

### 1️⃣ 安装依赖

```bash
npm install
```

### 2️⃣ 从 Shopify 导出数据

#### 导出商品
1. 登录 Shopify 管理后台
2. `Products` → `Export` → 下载 CSV
3. 将文件重命名为 `products-export.csv` 并放到此目录

#### 导出博客
1. `Online Store` → `Blog Posts` → `Export`
2. 将文件重命名为 `blog-posts.csv` 并放到此目录

### 3️⃣ 下载图片

```bash
npm run download-images products-export.csv
```

图片会保存到 `./images/` 目录。

### 4️⃣ 转换数据格式

#### 转换商品数据
```bash
npm run convert-products products-export.csv
```

生成 `products-woocommerce.csv`

#### 转换博客文章
```bash
npm run convert-blog blog-posts.csv
```

生成 `wordpress-posts.xml`

### 5️⃣ 导入到 WordPress

#### 导入商品（需要 WooCommerce）

**方法 A：使用 WooCommerce 内置导入**
1. 安装并激活 WooCommerce 插件
2. `WooCommerce` → `Products` → `Import`
3. 上传 `products-woocommerce.csv`
4. 映射字段后完成导入

**方法 B：使用 WP All Import Pro（推荐）**
- 支持自动下载远程图片
- 更灵活的字段映射
- 更好的错误处理

#### 导入博客文章
1. `Tools` → `Import` → `WordPress`
2. 安装 WordPress Importer 插件（如果需要）
3. 上传 `wordpress-posts.xml`
4. 选择作者映射
5. 勾选 "Download and import file attachments"
6. 完成导入

## 📁 文件说明

| 文件 | 说明 |
|------|------|
| `shopify-export-guide.md` | 详细的导出和导入指南 |
| `download-images.js` | 批量下载图片脚本 |
| `convert-products.js` | 商品CSV格式转换 |
| `convert-blog.js` | 博客转WordPress WXR格式 |
| `package.json` | Node.js 依赖配置 |

## 🛠️ 脚本使用详解

### download-images.js

批量下载 Shopify 图片到本地。

```bash
node download-images.js <csv-file>
```

**选项：**
- 修改 `CONFIG.outputDir` 更改保存目录
- 修改 `CONFIG.concurrency` 调整并发数
- 失败的下载会重试 3 次
- 错误日志保存在 `images/errors.json`

### convert-products.js

将 Shopify 商品 CSV 转换为 WooCommerce 格式。

**转换的字段：**
- Title → Name
- Body (HTML) → Description
- Type → Categories
- Tags → Tags
- Images → Images (多图用逗号分隔)
- Variant Price → Regular price
- Variant Compare At Price → Sale price

### convert-blog.js

将 Shopify 博客 CSV 转换为 WordPress WXR 格式。

**配置：**
```javascript
const CONFIG = {
  siteUrl: 'https://taoismsect.com',  // 改为你的原网站
  author: 'admin'                      // 默认作者
};
```

## ⚙️ WordPress 配置建议

### 必装插件
- **WooCommerce** - 电商功能
- **WP All Import Pro** - 高级导入（推荐）
- **Redirection** - URL 重定向
- **ShortPixel** - 图片优化

### 导入后检查清单
- [ ] 所有商品图片正确显示
- [ ] 商品分类和标签正确
- [ ] 博客文章格式正常
- [ ] 内链没有断开
- [ ] 设置 301 重定向（旧URL → 新URL）
- [ ] 测试支付流程
- [ ] 检查 SEO 设置

## 🔧 常见问题

### Q: 图片下载失败怎么办？
A: 检查 `images/errors.json`，手动下载失败的图片，或使用 WP All Import 的自动下载功能。

### Q: 商品变体如何处理？
A: 当前脚本将变体合并为简单商品。如需保留变体，建议使用 WP All Import Pro 手动映射。

### Q: 如何保留 SEO 设置？
A:
1. 安装 Yoast SEO 或 Rank Math
2. 使用 WP All Import 的 SEO 扩展
3. 映射 meta title、description 等字段

### Q: 导入后 URL 结构不同怎么办？
A: 使用 Redirection 插件创建 301 重定向：
```
/products/product-name → /product/product-name
/blogs/news/post-name → /blog/post-name
```

## 📚 更多资源

- [WooCommerce 官方文档](https://woocommerce.com/documentation/)
- [WP All Import 文档](https://www.wpallimport.com/documentation/)
- [WordPress 导入器](https://wordpress.org/plugins/wordpress-importer/)

## ⚠️ 注意事项

1. **备份**：迁移前务必备份 Shopify 数据
2. **测试环境**：先在测试站点导入测试
3. **图片版权**：确保有权使用所有图片
4. **支付网关**：需要重新配置支付方式
5. **域名切换**：迁移完成后再切换域名DNS
6. **SSL证书**：确保新站点已配置 HTTPS

## 📄 许可

MIT License

---

需要帮助？查看 `shopify-export-guide.md` 获取更详细的说明。
