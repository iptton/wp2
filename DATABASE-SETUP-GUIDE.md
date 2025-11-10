# 数据库配置指南

## 问题：Error establishing a database connection

这个错误表示 WordPress 无法连接到 MySQL 数据库，通常是因为缺少 `.env` 配置文件。

---

## ✅ 解决方案

### 第1步：创建 .env 文件

项目根目录需要一个 `.env` 文件来配置数据库连接：

```bash
cd /Users/zxnap/code/MyWorks/taoism
cp .env.example .env
```

或者手动创建 `.env` 文件，内容如下：

```env
# MySQL 数据库配置
MYSQL_ROOT_PASSWORD=root_password_secure_123
MYSQL_DATABASE=wordpress_taoism
MYSQL_USER=wordpress_user
MYSQL_PASSWORD=wordpress_pass_123

# WordPress 配置
WORDPRESS_DB_HOST=db:3306
WORDPRESS_DB_NAME=wordpress_taoism
WORDPRESS_DB_USER=wordpress_user
WORDPRESS_DB_PASSWORD=wordpress_pass_123
WORDPRESS_TABLE_PREFIX=wp_
WORDPRESS_DEBUG=false
```

### 第2步：重启 Docker 容器

```bash
# 停止并删除现有容器和数据卷
docker-compose down -v

# 重新启动所有服务
docker-compose up -d
```

### 第3步：验证服务状态

```bash
# 查看容器状态
docker-compose ps

# 查看 WordPress 日志
docker-compose logs wordpress

# 查看 MySQL 日志
docker-compose logs db
```

### 第4步：访问网站

打开浏览器访问：
- **WordPress 站点：** http://localhost:8080
- **phpMyAdmin：** http://localhost:8081

---

## 📋 配置说明

### 数据库凭据

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `MYSQL_ROOT_PASSWORD` | `root_password_secure_123` | MySQL root 密码 |
| `MYSQL_DATABASE` | `wordpress_taoism` | 数据库名称 |
| `MYSQL_USER` | `wordpress_user` | 数据库用户名 |
| `MYSQL_PASSWORD` | `wordpress_pass_123` | 数据库用户密码 |

### WordPress 配置

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `WORDPRESS_DB_HOST` | `db:3306` | 数据库主机地址 |
| `WORDPRESS_DB_NAME` | `wordpress_taoism` | WordPress 使用的数据库名 |
| `WORDPRESS_DB_USER` | `wordpress_user` | WordPress 数据库用户 |
| `WORDPRESS_DB_PASSWORD` | `wordpress_pass_123` | WordPress 数据库密码 |
| `WORDPRESS_TABLE_PREFIX` | `wp_` | 数据库表前缀 |
| `WORDPRESS_DEBUG` | `false` | 调试模式 |

---

## 🔒 安全注意事项

### 生产环境建议

1. **使用强密码**
   ```env
   # 使用复杂的随机密码
   MYSQL_ROOT_PASSWORD=xK9!mP#7qR$2wE@5tY
   MYSQL_PASSWORD=aB3@dF#6hJ$9kL!2nM
   ```

2. **不要提交 .env 到版本控制**
   确保 `.gitignore` 包含：
   ```gitignore
   .env
   .env.local
   .env.*.local
   ```

3. **限制数据库访问**
   - 不要在生产环境暴露 MySQL 端口（3306）
   - 使用防火墙规则限制访问

4. **定期备份**
   ```bash
   # 备份数据库
   docker exec taoism-mysql mysqldump -u wordpress_user -pwordpress_pass_123 wordpress_taoism > backup.sql
   ```

---

## 🐛 常见问题排查

### 问题1：容器启动但仍然无法连接

**解决方案：**
```bash
# 1. 检查 MySQL 容器是否就绪
docker-compose logs db | grep "ready for connections"

# 2. 等待 MySQL 完全启动（约30秒）
sleep 30

# 3. 重启 WordPress 容器
docker-compose restart wordpress
```

### 问题2：密码认证失败

**解决方案：**
```bash
# 1. 完全清理并重建
docker-compose down -v
docker-compose up -d

# 2. 检查 .env 文件编码
file .env  # 应该是 ASCII 或 UTF-8

# 3. 确认没有多余空格
cat .env | grep MYSQL
```

### 问题3：权限错误

**解决方案：**
```bash
# 检查文件权限
ls -la .env

# 修改权限（如需要）
chmod 600 .env
```

### 问题4：数据卷冲突

**解决方案：**
```bash
# 列出所有卷
docker volume ls

# 删除旧的数据卷
docker volume rm taoism_db_data taoism_wordpress_data

# 重新创建
docker-compose up -d
```

---

## 📊 验证连接

### 方法1：通过 phpMyAdmin

1. 访问 http://localhost:8081
2. 登录信息：
   - **服务器：** db
   - **用户名：** wordpress_user
   - **密码：** wordpress_pass_123
3. 检查是否能看到 `wordpress_taoism` 数据库

### 方法2：通过命令行

```bash
# 连接到 MySQL 容器
docker exec -it taoism-mysql mysql -u wordpress_user -pwordpress_pass_123

# 查看数据库
SHOW DATABASES;

# 使用 WordPress 数据库
USE wordpress_taoism;

# 查看表
SHOW TABLES;
```

### 方法3：测试连接脚本

创建 `test-db.php` 在 WordPress 目录：
```php
<?php
$host = 'db:3306';
$db = 'wordpress_taoism';
$user = 'wordpress_user';
$pass = 'wordpress_pass_123';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db", $user, $pass);
    echo "✅ 数据库连接成功！\n";
} catch(PDOException $e) {
    echo "❌ 连接失败: " . $e->getMessage() . "\n";
}
?>
```

访问：http://localhost:8080/test-db.php

---

## 🔄 重置数据库

如果需要完全重置：

```bash
# 1. 停止所有服务
docker-compose down -v

# 2. 删除 WordPress 配置（可选）
rm WordPress/wp-config.php

# 3. 重新启动
docker-compose up -d

# 4. 重新安装 WordPress
# 访问 http://localhost:8080
```

---

## 📞 获取帮助

如果问题仍未解决：

1. **查看完整日志**
   ```bash
   docker-compose logs --tail=100
   ```

2. **检查容器健康状态**
   ```bash
   docker inspect taoism-mysql | grep -A 10 Health
   docker inspect taoism-wordpress | grep -A 10 Health
   ```

3. **进入容器调试**
   ```bash
   # 进入 WordPress 容器
   docker exec -it taoism-wordpress bash
   
   # 检查环境变量
   env | grep WORDPRESS
   
   # 测试数据库连接
   ping db
   ```

---

## 📚 相关文档

- [README-DOCKER.md](README-DOCKER.md) - Docker 完整指南
- [QUICK-START.md](QUICK-START.md) - 快速开始指南
- [FINAL-SUMMARY.md](WordPress/wp-content/themes/taoism-culture/FINAL-SUMMARY.md) - 主题功能总结

---

## ✅ 当前状态

✅ `.env` 文件已创建  
✅ 数据库凭据已配置  
✅ Docker 容器已重启  
✅ MySQL 服务运行正常  
✅ WordPress 服务运行正常  
✅ 数据库连接已建立  

**状态：** 🟢 正常运行

您现在可以访问：
- **WordPress：** http://localhost:8080
- **phpMyAdmin：** http://localhost:8081

---

**更新日期：** 2025-11-10  
**版本：** 1.0

