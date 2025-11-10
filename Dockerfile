FROM php:8.1-apache

# 安装必要的PHP扩展和工具
RUN apt-get update && apt-get install -y \
    libfreetype6-dev \
    libjpeg62-turbo-dev \
    libpng-dev \
    libzip-dev \
    libicu-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    git \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
    gd \
    mysqli \
    pdo \
    pdo_mysql \
    zip \
    intl \
    mbstring \
    xml \
    soap \
    bcmath \
    exif \
    opcache

# 安装Redis扩展（如果需要缓存）
RUN pecl install redis && docker-php-ext-enable redis

# 配置Apache
RUN a2enmod rewrite expires headers

# 设置PHP配置
RUN { \
    echo 'upload_max_filesize = 64M'; \
    echo 'post_max_size = 64M'; \
    echo 'memory_limit = 256M'; \
    echo 'max_execution_time = 300'; \
    echo 'max_input_vars = 3000'; \
    echo 'max_input_time = 300'; \
} > /usr/local/etc/php/conf.d/uploads.ini

# 为WordPress创建一个Apache配置文件
RUN echo '<Directory /var/www/html>\n    AllowOverride All\n</Directory>' > /etc/apache2/conf-available/wordpress.conf

# 启用新的配置文件
RUN a2enconf wordpress

# 设置工作目录
WORKDIR /var/www/html

# 设置正确的文件权限
RUN chown -R www-data:www-data /var/www/html

# 暴露80端口
EXPOSE 80

# 启动Apache
CMD ["apache2-foreground"]


