# Shopify 到 WordPress 迁移指南

## 第一步：从 Shopify 导出数据

### 1. 导出商品数据
1. 登录 Shopify 管理后台
2. 进入 `Products` (商品)
3. 点击右上角 `Export` (导出)
4. 选择导出选项：
   - Export: `All products` (所有商品)
   - Export as: `CSV for Excel, Numbers, or other spreadsheet programs`
5. 点击 `Export products` 下载 CSV 文件

### 2. 导出博客文章
1. 在 Shopify 管理后台
2. 进入 `Online Store` > `Blog Posts` (博客文章)
3. 点击 `Export` 导出所有文章为 CSV

### 3. 下载图片
**方法A：使用 Shopify 应用**
- 安装 "Excelify" 应用（付费，但功能强大）
- 可以导出产品、博客、图片的完整数据

**方法B：手动处理**
- 导出的 CSV 文件包含图片 URL
- 使用脚本批量下载（见下方脚本）

### 4. 导出页面（如果有）
1. 进入 `Online Store` > `Pages`
2. 逐个复制页面内容，或使用 Excelify 应用批量导出

## 第二步：数据整理和转换

CSV 文件字段说明：

**商品 CSV 主要字段：**
- Handle: 商品唯一标识
- Title: 商品标题
- Body (HTML): 商品描述
- Vendor: 供应商
- Type: 商品类型
- Tags: 标签
- Variant Price: 价格
- Image Src: 图片链接
- Image Alt Text: 图片说明

**博客 CSV 主要字段：**
- Title: 文章标题
- Body (HTML): 文章内容
- Author: 作者
- Tags: 标签
- Published: 发布状态

## 第三步：导入到 WordPress

### 方案A：使用插件（推荐）

**1. WooCommerce（用于商品）**
```
安装插件：WooCommerce + Product CSV Import Suite
步骤：
1. 安装并激活 WooCommerce
2. 进入 WooCommerce > Products > Import
3. 上传转换后的 CSV 文件
4. 映射字段（下方有详细说明）
5. 导入商品
```

**2. WP All Import（强大的导入工具）**
```
安装：WP All Import Pro（支持图片下载）
优点：
- 可视化字段映射
- 自动下载远程图片
- 支持自定义字段
- 可以导入商品和文章
```

### 方案B：使用脚本转换（本方案提供）

见附带的转换脚本

## 第四步：图片处理

### 选项1：让 WordPress 自动下载
- WP All Import Pro 可以自动从 URL 下载图片

### 选项2：先下载再上传
1. 使用提供的脚本下载所有图片
2. 使用 FTP 上传到 WordPress `wp-content/uploads/`
3. 在导入时使用本地路径

## 数据映射关系

### Shopify 到 WooCommerce 字段映射：
| Shopify 字段 | WooCommerce 字段 |
|-------------|-----------------|
| Title | Product Name |
| Body (HTML) | Description |
| Vendor | Brand (需要品牌插件) |
| Type | Product Category |
| Tags | Product Tags |
| Variant Price | Regular Price |
| Image Src | Images |
| Published | Status (published/draft) |

### Shopify Blog 到 WordPress Posts 字段映射：
| Shopify 字段 | WordPress 字段 |
|-------------|---------------|
| Title | Post Title |
| Body (HTML) | Post Content |
| Author | Post Author |
| Tags | Post Tags |
| Published | Post Status |
| Published At | Post Date |

## 注意事项

1. **备份原网站**：迁移前先在 Shopify 做完整备份
2. **测试环境**：建议先在 WordPress 测试环境导入
3. **图片路径**：导入后检查图片是否正确显示
4. **SEO重定向**：使用 Redirection 插件设置 301 重定向
5. **URL结构**：确保新旧 URL 映射关系
6. **付款方式**：重新配置 WooCommerce 付款网关
7. **主题适配**：确保 WordPress 主题支持 WooCommerce

## 推荐工具

- **Shopify 端**：Excelify (导出数据)
- **WordPress 端**：
  - WP All Import Pro (导入)
  - WooCommerce (电商功能)
  - Redirection (URL 重定向)
  - ShortPixel (图片优化)
