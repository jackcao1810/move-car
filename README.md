# 智能挪车通知系统

一个用于通知车主挪车的Web应用系统，支持二维码扫码、邮件通知、API Webhook通知以及车主与挪车人之间的消息交互。

## 🚀 功能特性

### 车主端
- ✅ 登录认证和密码管理
- ✅ 二维码管理（创建、编辑、删除、生成二维码图片）
- ✅ 设置二维码有效期和启用/停用状态
- ✅ 挪车请求管理（查看详情、标记完成）
- ✅ **实时消息聊天**（支持车主与挪车人实时沟通）
- ✅ **静默更新**（消息更新不刷新页面）
- ✅ 数据统计（今日请求数、待处理数等）
- ✅ **通知状态显示**（查看系统通知配置状态）

### 挪车用户端
- ✅ 扫码访问（无需登录，匿名用户保护）
- ✅ 填写挪车请求（电话可选、留言必填）
- ✅ **实时聊天**（每5秒轮询，无感更新）
- ✅ **会话持久化**（24小时内可重新扫码查看历史）
- ✅ **匿名保护**（不强制要求姓名，保护隐私）

### 管理员端
- ✅ 车主账号管理（创建、编辑、删除）
- ✅ **全局通知配置**（统一配置SMTP和API，所有车主共用）
- ✅ 系统整体运行状态监控
- ✅ **通知测试功能**（验证邮件和API配置）
- ✅ 车主统计数据查看

### 通知系统
- ✅ **全局统一配置**：管理员统一配置SMTP和API，所有车主共用
- ✅ **邮件通知**：支持主流邮箱服务（QQ、163、Gmail、企业邮箱等）
- ✅ **API Webhook通知**：支持企业微信、钉钉、飞书等集成
- ✅ **多渠道并行**：邮件和API通知可同时启用
- ✅ **测试验证**：内置测试功能验证配置正确性

### 数据管理
- ✅ **自动清理**：消息记录保留30天后自动清理
- ✅ **已完成请求**：超过30天自动删除
- ✅ **二维码有效期**：支持设置有效期，过期自动停用
- ✅ **会话持久化**：挪车用户支持24小时内重新扫码查看历史消息

## 🛠 技术栈

### 后端
- **Node.js 16+** + **Express.js 4.18.2**
- **SQLite数据库**（better-sqlite3）- 轻量级，零配置
- **JWT认证**（jsonwebtoken 9.0.2）- 无状态认证
- **密码哈希**（bcryptjs）- 安全密码存储
- **输入验证**（express-validator）- 参数验证
- **邮件发送**（nodemailer）- 邮件通知
- **API调用**（axios）- Webhook通知
- **二维码生成**（qrcode）- 动态二维码

### 前端
- **Vue 3.3.11** + **Composition API** - 现代化Vue开发
- **Vite 4.5.2** - 极速构建工具
- **Vue Router 4.2.5** - 路由管理
- **Pinia 2.1.7** - 状态管理
- **Axios 1.6.2** - HTTP客户端
- **原生CSS** - 轻量级，无额外依赖

## 🚀 快速开始

### 环境要求
- Node.js 16+
- npm 或 yarn

### 安装依赖

#### 后端
```bash
cd backend
npm install
```

#### 前端
```bash
cd frontend
npm install
```

### 配置环境变量

复制 `backend/.env.example` 为 `backend/.env` 并修改配置：

```env
PORT=3000
JWT_SECRET=your-secret-key-change-this-in-production
DATABASE_PATH=./data/movecar.db

# 重要：设置为你的实际域名，用于邮件中的链接
DOMAIN=http://localhost:3000
# 生产环境示例：DOMAIN=https://movecar.yourdomain.com
```

### 初始化数据库

```bash
cd backend
npm run init-db
```

默认管理员账号：
- 用户名：`admin`
- 密码：`admin123`

### 启动服务

#### 开发模式

启动后端：
```bash
cd backend
npm run dev
```

启动前端（新终端）：
```bash
cd frontend
npm run dev
```

访问地址：
- 前端开发服务器：http://localhost:5173
- 后端API：http://localhost:3000

#### 生产模式

构建前端：
```bash
cd frontend
npm run build
```

启动后端：
```bash
cd backend
npm start
```

## 📁 项目结构

```
MoveCar/
├── backend/                 # 后端项目
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── controllers/    # 控制器
│   │   ├── middlewares/    # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   ├── services/       # 服务
│   │   ├── utils/          # 工具
│   │   └── app.js          # 入口文件
│   ├── data/               # 数据库文件目录
│   └── package.json
│
└── frontend/               # 前端项目
    ├── src/
    │   ├── api/            # API接口
    │   ├── views/          # 页面
    │   │   ├── admin/      # 管理员页面
    │   │   ├── mover/      # 挪车用户页面
    │   │   └── owner/      # 车主页面
    │   ├── App.vue
    │   └── main.js
    └── package.json
```

## 📖 使用指南

### 快速流程
1. **管理员初始化**：登录admin账号，配置全局SMTP/API通知
2. **创建车主账号**：管理员为车主创建账号
3. **车主配置**：车主登录，创建二维码，生成图片并张贴
4. **扫码挪车**：挪车人扫码，填写请求，系统自动通知车主
5. **实时沟通**：双方通过系统进行实时消息沟通
6. **完成处理**：车主处理完成后标记为已完成

### 详细使用说明
- 查看 [用户使用手册](docs/user-guide.md)
- 参考 [SMTP配置指南](docs/smtp-config.md)
- 查看 [API Webhook集成指南](docs/api-webhook.md)

## 🔧 配置指南

### 管理员必做配置
1. **修改默认密码**：首次登录后立即修改admin密码
2. **配置邮件通知**：设置SMTP服务器（支持QQ、163、Gmail等）
3. **测试通知功能**：确保邮件和API通知正常工作
4. **创建车主账号**：为实际使用系统的车主创建账号

### 邮件通知配置
支持主流邮箱服务：
- **QQ邮箱**：smtp.qq.com，端口465，使用授权码
- **163邮箱**：smtp.163.com，端口465，使用授权码
- **Gmail**：smtp.gmail.com，端口587，使用应用专用密码
- **企业邮箱**：阿里云、腾讯、网易等企业邮箱

详细配置请参考 [SMTP配置指南](docs/smtp-config.md)

### 企业集成配置
支持集成到：
- **企业微信**：群机器人、应用消息
- **钉钉**：群机器人、工作通知
- **飞书**：群机器人、消息卡片
- **自定义Webhook**：任意支持HTTP POST的系统

详细配置请参考 [API Webhook集成指南](docs/api-webhook.md)

## 🚀 部署说明

### 生产环境部署
详细部署指南请参考 [部署文档](docs/deployment.md)，包含：
- PM2进程管理配置
- Nginx反向代理设置
- SSL证书配置（Let's Encrypt）
- Docker容器化部署
- 系统性能优化

### 快速部署命令
```bash
# 使用PM2部署
npm install -g pm2
cd backend
pm2 start src/app.js --name movecar-backend
pm2 save
pm2 startup

# 或Docker部署
docker-compose up -d
```

## 📚 完整文档

### 技术文档
- [API文档](docs/api.md) - 完整的API接口说明
- [部署文档](docs/deployment.md) - 生产环境部署指南
- [SMTP配置指南](docs/smtp-config.md) - 邮件通知配置详解
- [API Webhook集成指南](docs/api-webhook.md) - 企业微信/钉钉集成

### 用户文档
- [用户使用手册](docs/user-guide.md) - 车主/管理员/挪车人使用说明

### 开发文档
- [开发指南](docs/development.md) - 开发环境搭建和贡献指南
- [FAQ常见问题](docs/faq.md) - 常见问题解答

### 文档导航
查看 [docs/README.md](docs/README.md) 获取完整的文档索引

## 🔒 安全特性

### 认证安全
- JWT无状态认证，token有效期7天
- bcrypt密码哈希，加盐存储
- 输入参数验证，防止注入攻击

### 数据安全
- 匿名用户保护（不强制要求姓名）
- 消息30天后自动清理
- 已完成请求30天后自动删除
- 数据库文件权限控制

### 系统安全
- CORS跨域保护
- 错误信息脱敏
- 管理员权限控制
- 全局配置统一管理

## ⚡ 性能优化

### 后端优化
- SQLite WAL模式，提高并发性能
- 数据库索引优化
- 定时清理老旧数据
- 连接池和超时设置

### 前端优化
- 静默更新机制（无页面刷新）
- 响应式设计，移动端适配
- 图片和资源压缩
- 代码分割和懒加载

## 📊 系统特点

### 易用性
- 零配置数据库（SQLite）
- 直观的用户界面
- 详细的使用文档
- 一键测试功能

### 扩展性
- 模块化架构设计
- 支持多种通知渠道
- 灵活的配置选项
- 完善的API接口

### 稳定性
- 完善的错误处理
- 数据自动备份建议
- 生产环境部署指南
- 7×24小时运行支持

## 🤝 贡献与支持

- 查看 [开发指南](docs/development.md) 了解如何贡献代码
- 通过GitHub Issues提交问题和建议
- 欢迎提交Pull Request改进系统

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

**⭐ 如果这个项目对您有帮助，请给个Star支持一下！**

**💡 建议**: 首次使用建议先阅读相关配置文档，确保正确配置通知功能后再正式使用。