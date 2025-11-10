#!/bin/bash

echo "======================================"
echo "WordPress Docker 部署脚本"
echo "======================================"
echo ""

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ 错误: Docker未安装"
    echo "请先安装Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# 检查Docker是否运行
if ! docker info &> /dev/null; then
    echo "❌ 错误: Docker未运行"
    echo "请启动Docker Desktop"
    exit 1
fi

echo "✅ Docker已安装并运行"
echo ""

# 检查.env文件是否存在
if [ ! -f .env ]; then
    echo "📝 创建.env文件..."
    cp .env.example .env
    echo "✅ .env文件已创建"
    echo "💡 提示: 你可以编辑.env文件来修改配置"
    echo ""
fi

# 备份原有wp-config.php
if [ -f WordPress/wp-config.php ] && [ ! -f WordPress/wp-config.php.backup ]; then
    echo "💾 备份原有wp-config.php..."
    cp WordPress/wp-config.php WordPress/wp-config.php.backup
    echo "✅ 已备份到 WordPress/wp-config.php.backup"
    echo ""
fi

# 切换到Docker版本的配置
if [ -f WordPress/wp-config-docker.php ]; then
    echo "🔄 切换到Docker配置..."
    cp WordPress/wp-config-docker.php WordPress/wp-config.php
    echo "✅ 已切换到Docker配置"
    echo ""
fi

# 停止可能存在的旧容器
echo "🧹 清理旧容器..."
docker-compose down 2>/dev/null
echo ""

# 构建并启动容器
echo "🚀 启动Docker容器..."
echo "这可能需要几分钟时间（首次运行需要下载镜像）..."
echo ""

docker-compose up -d --build

# 检查容器状态
echo ""
echo "📊 检查容器状态..."
sleep 3
docker-compose ps

echo ""
echo "======================================"
echo "✅ 部署完成！"
echo "======================================"
echo ""
echo "📍 访问地址:"
echo "   WordPress网站: http://localhost:8080"
echo "   phpMyAdmin:    http://localhost:8081"
echo ""
echo "📝 数据库信息:"
echo "   数据库名: wordpress_taoism"
echo "   用户名:   wordpress_user"
echo "   密码:     wordpress_pass_123"
echo ""
echo "🔧 常用命令:"
echo "   查看日志:   docker-compose logs -f"
echo "   停止服务:   docker-compose stop"
echo "   启动服务:   docker-compose start"
echo "   重启服务:   docker-compose restart"
echo "   删除容器:   docker-compose down"
echo ""
echo "📖 更多信息请查看: README-DOCKER.md"
echo ""

# 等待WordPress启动
echo "⏳ 等待WordPress启动..."
for i in {1..30}; do
    if curl -s http://localhost:8080 > /dev/null 2>&1; then
        echo "✅ WordPress已启动!"
        echo ""
        echo "🌐 现在可以在浏览器中打开: http://localhost:8080"
        exit 0
    fi
    echo -n "."
    sleep 2
done

echo ""
echo "⚠️  WordPress启动时间较长，请稍候再访问"
echo "   可以运行 'docker-compose logs -f wordpress' 查看启动日志"


