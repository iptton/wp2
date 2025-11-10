# WordPress Docker 部署指南

本项目使用Docker和Docker Compose在本地部署WordPress站点。

## 前置要求

确保你的系统已安装：
- Docker Desktop (或 Docker Engine)
- Docker Compose

### 安装Docker (macOS)

```bash
# 使用Homebrew安装
brew install --cask docker

# 或者从官网下载：https://www.docker.com/products/docker-desktop
```

## 快速开始

### 1. 备份原有配置（重要！）

```bash
# 备份原有的wp-config.php
cp WordPress/wp-config.php WordPress/wp-config.php.backup
```

### 2. 切换到Docker配置

```bash
# 使用Docker版本的配置文件
cp WordPress/wp-config-docker.php WordPress/wp-config.php
```

### 3. 配置环境变量（可选）

编辑 `.env` 文件，根据需要修改数据库密码等配置：

```bash
# 使用你喜欢的编辑器打开
nano .env
```

### 4. 启动Docker容器

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看容器状态
docker-compose ps

# 查看日志
docker-compose logs -f wordpress
```

### 5. 访问网站

启动成功后，可以通过以下地址访问：

- **WordPress网站**: http://localhost:8080
- **phpMyAdmin**: http://localhost:8081 (数据库管理)

### 6. WordPress安装

首次访问时会看到WordPress安装向导，按照提示完成安装：

1. 选择语言
2. 设置站点标题
3. 创建管理员账户
4. 完成安装

## 常用命令

```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose stop

# 停止并删除容器（数据保留在volumes中）
docker-compose down

# 停止并删除容器和数据（谨慎使用！）
docker-compose down -v

# 重启服务
docker-compose restart

# 查看日志
docker-compose logs -f

# 只查看WordPress日志
docker-compose logs -f wordpress

# 进入WordPress容器
docker-compose exec wordpress bash

# 进入MySQL容器
docker-compose exec db bash

# 重新构建镜像
docker-compose build --no-cache
```

## 数据持久化

项目使用Docker volumes来持久化数据：

- `db_data`: MySQL数据库文件
- `wordpress_data`: WordPress上传的文件

即使删除容器，这些数据也会保留。

## 导入现有数据库（如果需要）

如果你有现有的数据库备份文件：

```bash
# 1. 将SQL文件复制到项目目录
cp /path/to/your/backup.sql ./

# 2. 导入到MySQL容器
docker-compose exec -T db mysql -u wordpress_user -pwordpress_pass_123 wordpress_taoism < backup.sql
```

## 端口配置

默认端口配置（在 `.env` 文件中修改）：

- WordPress: 8080
- phpMyAdmin: 8081  
- MySQL: 3306

如果端口冲突，可以修改 `.env` 文件中的端口配置。

## 性能优化

### 1. 启用对象缓存

项目已包含Redis支持，如需启用：

```yaml
# 在docker-compose.yml中添加Redis服务
redis:
  image: redis:alpine
  container_name: taoism-redis
  restart: always
  networks:
    - wordpress-network
```

### 2. PHP配置优化

在 `Dockerfile` 中已经配置了：
- upload_max_filesize: 64M
- post_max_size: 64M
- memory_limit: 256M
- max_execution_time: 300

## 故障排除

### 端口被占用

```bash
# 检查端口占用
lsof -i :8080

# 修改.env文件中的端口
WORDPRESS_PORT=8888
```

### 权限问题

```bash
# 修复WordPress文件权限
docker-compose exec wordpress chown -R www-data:www-data /var/www/html
```

### 数据库连接失败

```bash
# 检查数据库容器状态
docker-compose logs db

# 重启数据库容器
docker-compose restart db
```

### 清理并重新开始

```bash
# 停止所有容器
docker-compose down

# 删除所有数据（谨慎！）
docker-compose down -v

# 清理Docker缓存
docker system prune -a

# 重新构建和启动
docker-compose up -d --build
```

## 生产环境注意事项

如果要部署到生产环境，请注意：

1. 修改 `.env` 中的所有密码为强密码
2. 设置 `WORDPRESS_DEBUG=false`
3. 配置HTTPS证书
4. 定期备份数据库和文件
5. 考虑使用专业的数据库服务
6. 配置防火墙和安全组规则

## 备份和恢复

### 备份

```bash
# 备份数据库
docker-compose exec db mysqldump -u wordpress_user -pwordpress_pass_123 wordpress_taoism > backup_$(date +%Y%m%d).sql

# 备份WordPress文件
tar -czf wordpress_backup_$(date +%Y%m%d).tar.gz WordPress/
```

### 恢复

```bash
# 恢复数据库
docker-compose exec -T db mysql -u wordpress_user -pwordpress_pass_123 wordpress_taoism < backup_20250110.sql

# 恢复WordPress文件
tar -xzf wordpress_backup_20250110.tar.gz
```

## 支持

如遇问题，请查看：
- Docker日志: `docker-compose logs`
- WordPress日志: `WordPress/wp-content/debug.log` (需启用WP_DEBUG)
- MySQL日志: `docker-compose logs db`


