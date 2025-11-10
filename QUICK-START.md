# 🚀 WordPress Docker 快速部署

## 三步快速启动

### 步骤 1: 创建环境配置文件

```bash
cp .env.example .env
```

### 步骤 2: 运行启动脚本

```bash
./start-docker.sh
```

### 步骤 3: 访问网站

打开浏览器访问: **http://localhost:8080**

---

## 🔧 手动部署（如果脚本无法运行）

### 1. 创建 `.env` 文件

```bash
cp .env.example .env
```

### 2. 备份并切换配置文件

```bash
# 备份原配置
cp WordPress/wp-config.php WordPress/wp-config.php.backup

# 使用Docker配置
cp WordPress/wp-config-docker.php WordPress/wp-config.php
```

### 3. 启动Docker服务

```bash
docker-compose up -d
```

### 4. 查看状态

```bash
docker-compose ps
```

---

## 📍 访问地址

- **WordPress**: http://localhost:8080
- **phpMyAdmin**: http://localhost:8081

## 🔐 默认数据库信息

- 数据库名: `wordpress_taoism`
- 用户名: `wordpress_user`
- 密码: `wordpress_pass_123`

---

## ⚙️ 常用命令

```bash
# 启动
docker-compose up -d

# 停止
docker-compose stop

# 重启
docker-compose restart

# 查看日志
docker-compose logs -f

# 停止并删除容器（数据保留）
docker-compose down

# 查看运行状态
docker-compose ps
```

---

## 🆘 遇到问题？

### 端口被占用

编辑 `.env` 文件，修改端口：

```env
WORDPRESS_PORT=8888
PHPMYADMIN_PORT=8882
```

### Docker未启动

确保Docker Desktop正在运行

### 权限问题

```bash
docker-compose exec wordpress chown -R www-data:www-data /var/www/html
```

### 数据库连接失败

```bash
# 重启数据库
docker-compose restart db

# 查看数据库日志
docker-compose logs db
```

---

## 📚 详细文档

完整文档请查看: [README-DOCKER.md](README-DOCKER.md)


