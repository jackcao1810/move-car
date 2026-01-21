# 部署文档

本文档详细介绍智能挪车通知系统的生产环境部署方案，包括PM2进程管理、Nginx反向代理、SSL证书配置等。

## 📋 部署前准备

### 1. 环境要求
- **操作系统**: Ubuntu 20.04+ / CentOS 8+ / Debian 10+
- **Node.js**: 16.0.0+
- **npm**: 7.0.0+
- **PM2**: 最新版本
- **Nginx**: 1.18.0+
- **Git**: 最新版本

### 2. 域名和SSL证书
- 准备一个域名（如：movecar.yourdomain.com）
- 申请SSL证书（推荐使用Let's Encrypt免费证书）
- 确保域名已正确解析到服务器IP

### 3. 服务器配置
- 开放端口：80（HTTP）、443（HTTPS）、3000（应用）
- 确保服务器有足够的磁盘空间（建议至少10GB）
- 配置防火墙规则

## 🚀 逐步部署指南

### 步骤1：服务器环境配置

#### 安装Node.js 18.x
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

#### 安装PM2进程管理器
```bash
sudo npm install -g pm2
```

#### 安装Nginx
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install epel-release
sudo yum install nginx
```

### 步骤2：项目部署

#### 克隆项目代码
```bash
cd /opt
git clone https://github.com/yourusername/MoveCar.git
cd MoveCar
```

#### 安装后端依赖
```bash
cd backend
npm install --production
```

#### 配置生产环境变量
```bash
cp .env.example .env
```

编辑 `.env` 文件：
```env
PORT=3000
JWT_SECRET=your-very-secure-jwt-secret-key-change-this-in-production
DATABASE_PATH=./data/movecar.db

# 重要：设置为你的实际域名
DOMAIN=https://movecar.yourdomain.com
```

#### 初始化数据库
```bash
npm run init-db
```

#### 构建前端
```bash
cd ../frontend
npm install
npm run build
```

### 步骤3：使用PM2启动应用

#### 创建PM2配置文件
在 `backend` 目录下创建 `ecosystem.config.js`：
```javascript
module.exports = {
  apps: [{
    name: 'movecar-backend',
    script: 'src/app.js',
    cwd: '/opt/MoveCar/backend',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/pm2/movecar-error.log',
    out_file: '/var/log/pm2/movecar-out.log',
    log_file: '/var/log/pm2/movecar-combined.log',
    time: true,
    max_memory_restart: '500M',
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s',
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000,
    env_production: {
      NODE_ENV: 'production'
    }
  }]
};
```

#### 启动应用
```bash
pm2 start ecosystem.config.js
pm2 save
```

#### 设置PM2开机自启
```bash
pm2 startup
# 执行输出的命令，例如：
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u youruser --hp /home/youruser
pm2 save
```

### 步骤4：Nginx反向代理配置

#### 创建Nginx配置文件
创建 `/etc/nginx/sites-available/movecar`：
```nginx
# HTTP重定向到HTTPS
server {
    listen 80;
    server_name movecar.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS配置
server {
    listen 443 ssl http2;
    server_name movecar.yourdomain.com;

    # SSL证书配置
    ssl_certificate /etc/letsencrypt/live/movecar.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/movecar.yourdomain.com/privkey.pem;
    
    # SSL安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-SHA256:ECDHE-RSA-AES256-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # 安全头配置
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    # 日志配置
    access_log /var/log/nginx/movecar-access.log;
    error_log /var/log/nginx/movecar-error.log;

    # 静态文件缓存配置
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        gzip_static on;
    }

    # API代理配置
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 超时配置
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # 前端静态文件
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 启用站点配置
```bash
sudo ln -s /etc/nginx/sites-available/movecar /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🔒 SSL证书配置（Let's Encrypt）

### 安装Certbot
```bash
# Ubuntu/Debian
sudo apt install certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install epel-release
sudo yum install certbot python3-certbot-nginx
```

### 获取SSL证书
```bash
sudo certbot --nginx -d movecar.yourdomain.com
```

### 自动续期
Let's Encrypt证书有效期为90天，Certbot会自动配置续期：
```bash
# 测试自动续期
sudo certbot renew --dry-run

# 手动续期
sudo certbot renew
```

## 🐳 Docker部署方案

### Dockerfile（后端）
创建 `backend/Dockerfile`：
```dockerfile
FROM node:18-alpine

WORKDIR /app

# 安装依赖
COPY package*.json ./
RUN npm ci --only=production

# 复制应用代码
COPY . .

# 创建数据目录
RUN mkdir -p /app/data

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

# 启动应用
CMD ["npm", "start"]
```

### docker-compose.yml
创建项目根目录下的 `docker-compose.yml`：
```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: movecar-backend
    restart: unless-stopped
    ports:
      - "3000:3000"
    volumes:
      - ./backend/data:/app/data
      - ./backend/logs:/app/logs
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DOMAIN=https://movecar.yourdomain.com
    networks:
      - movecar-network
    depends_on:
      - nginx

  nginx:
    image: nginx:alpine
    container_name: movecar-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./frontend/dist:/usr/share/nginx/html:ro
      - ./ssl:/etc/nginx/ssl:ro
      - ./nginx/logs:/var/log/nginx
    networks:
      - movecar-network
    depends_on:
      - backend

networks:
  movecar-network:
    driver: bridge
```

### Docker部署命令
```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 重新构建
docker-compose build --no-cache
docker-compose up -d
```

## 📊 性能优化建议

### 1. Node.js性能优化
```javascript
// ecosystem.config.js 添加性能配置
module.exports = {
  apps: [{
    name: 'movecar-backend',
    script: 'src/app.js',
    // ... 其他配置
    max_memory_restart: '500M',
    node_args: '--max-old-space-size=512',
    env: {
      NODE_ENV: 'production',
      UV_THREADPOOL_SIZE: 128
    }
  }]
};
```

### 2. 数据库优化
- 启用WAL模式（已默认启用）
- 定期VACUUM数据库
- 监控数据库大小

### 3. 缓存策略
- Nginx静态文件缓存
- 数据库查询优化
- API响应缓存（如适用）

## 🔍 监控和日志

### PM2监控
```bash
# 查看应用状态
pm2 status

# 查看实时日志
pm2 logs movecar-backend

# 查看应用指标
pm2 monit

# 查看内存使用
pm2 show movecar-backend
```

### 系统监控
```bash
# 查看系统资源
htop

# 查看磁盘使用
df -h

# 查看网络连接
netstat -tulpn

# 查看Nginx日志
tail -f /var/log/nginx/movecar-access.log
```

## 🔄 备份和恢复

### 数据库备份
```bash
#!/bin/bash
# 创建备份脚本 backup.sh
BACKUP_DIR="/opt/backups/movecar"
DB_FILE="/opt/MoveCar/backend/data/movecar.db"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
cp $DB_FILE $BACKUP_DIR/movecar_${DATE}.db

# 删除30天前的备份
find $BACKUP_DIR -name "movecar_*.db" -mtime +30 -delete
```

### 设置定时备份
```bash
# 添加crontab任务
crontab -e

# 每天凌晨2点备份
0 2 * * * /opt/backup.sh
```

## 🚨 故障排查

### 常见问题

1. **应用无法启动**
   - 检查端口是否被占用
   - 查看PM2日志
   - 确认数据库文件权限

2. **Nginx 502错误**
   - 检查后端服务是否运行
   - 确认Nginx配置正确
   - 查看Nginx错误日志

3. **数据库锁定**
   - 检查是否有其他进程访问数据库
   - 重启应用服务
   - 手动删除锁定文件（谨慎操作）

### 日志查看
```bash
# 应用日志
tail -f /var/log/pm2/movecar-error.log

# Nginx日志
tail -f /var/log/nginx/movecar-error.log

# 系统日志
journalctl -u nginx -f
```

## 📞 技术支持

如遇到部署问题：
1. 检查各服务日志
2. 确认网络配置
3. 验证文件权限
4. 查看系统资源使用情况

---

**💡 提示**: 建议在测试环境先完整部署一遍，确认无误后再部署到生产环境。