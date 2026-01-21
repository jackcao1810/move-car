# 开发指南

本指南为开发者提供智能挪车通知系统的开发环境搭建、代码规范和贡献流程说明。

## 📋 目录

1. [开发环境搭建](#开发环境搭建)
2. [项目结构说明](#项目结构说明)
3. [代码规范](#代码规范)
4. [开发流程](#开发流程)
5. [测试指南](#测试指南)
6. [贡献指南](#贡献指南)
7. [常见问题](#常见问题)

---

## 🛠 开发环境搭建

### 1. 基础要求

#### 必需软件
- **Node.js**: 16.0.0+ (推荐使用nvm管理)
- **npm**: 7.0.0+
- **Git**: 最新版本
- **代码编辑器**: VS Code (推荐)

#### 推荐VS Code插件
- ESLint
- Prettier
- Vetur/Volar (Vue支持)
- SQLite Viewer
- Thunder Client (API测试)

### 2. 环境搭建步骤

#### 安装Node.js（使用nvm）
```bash
# 安装nvm（Node版本管理器）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 重新加载shell配置
source ~/.bashrc

# 安装Node.js 18
nvm install 18
nvm use 18
nvm alias default 18
```

#### 克隆项目
```bash
git clone https://github.com/yourusername/MoveCar.git
cd MoveCar
```

#### 安装依赖
```bash
# 后端依赖
cd backend
npm install

# 前端依赖
cd ../frontend
npm install
```

#### 配置开发环境
```bash
# 后端环境配置
cd backend
cp .env.example .env
# 编辑.env文件，设置开发环境配置

# 初始化数据库
npm run init-db
```

### 3. 启动开发环境

#### 后端开发服务器
```bash
cd backend
npm run dev
# 访问: http://localhost:3000
```

#### 前端开发服务器
```bash
cd frontend
npm run dev
# 访问: http://localhost:5173
```

---

## 📁 项目结构说明

### 后端结构
```
backend/
├── src/
│   ├── config/          # 配置相关
│   │   └── database.js  # 数据库初始化
│   ├── controllers/     # 控制器层
│   │   ├── admin.js     # 管理员功能
│   │   ├── auth.js      # 认证相关
│   │   ├── owner.js     # 车主管理
│   │   ├── qrcode.js    # 二维码管理
│   │   └── request.js   # 挪车请求
│   ├── middlewares/     # 中间件
│   │   ├── auth.js      # JWT认证
│   │   └── errorHandler.js # 错误处理
│   ├── models/         # 数据模型
│   │   └── database.js # 数据库连接
│   ├── routes/         # 路由定义
│   │   └── index.js    # 主路由文件
│   ├── services/       # 业务服务
│   │   ├── api.js      # API通知
│   │   ├── cleanup.js  # 定时清理
│   │   └── email.js    # 邮件通知
│   ├── utils/          # 工具函数
│   │   ├── id.js       # ID生成
│   │   └── validators.js # 参数验证
│   └── app.js          # 应用入口
├── data/               # 数据库文件
├── logs/               # 日志文件
└── tests/              # 测试文件
```

### 前端结构
```
frontend/
├── src/
│   ├── api/            # API接口封装
│   ├── components/     # 公共组件
│   ├── router/         # 路由配置
│   ├── stores/         # 状态管理
│   ├── views/          # 页面组件
│   │   ├── admin/      # 管理员页面
│   │   ├── mover/      # 挪车用户页面
│   │   └── owner/      # 车主页面
│   ├── App.vue         # 根组件
│   └── main.js         # 应用入口
├── public/             # 静态资源
└── tests/              # 测试文件
```

---

## 📝 代码规范

### 1. 后端代码规范

#### JavaScript风格
- 使用ES6+语法
- 2个空格缩进
- 单引号字符串
- 尾逗号
- 无分号（Prettier自动处理）

#### 命名规范
```javascript
// 变量：小驼峰
const userName = 'zhangsan'
const isActive = true

// 函数：小驼峰，动词开头
function getUserInfo() {}
function createQrcode() {}

// 常量：全大写，下划线分隔
const MAX_REQUESTS_PER_DAY = 100
const JWT_EXPIRY_TIME = '7d'

// 类：大驼峰
class UserController {}
class CustomError extends Error {}
```

#### 文件命名
- 控制器：
- 服务：
- 工具：
- 中间件：

#### API响应格式
```javascript
// 成功响应
{
  "message": "操作成功",
  "data": {},
  "timestamp": "2024-01-01T00:00:00.000Z"
}

// 错误响应
{
  "error": "错误描述",
  "details": {},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. 前端代码规范

#### Vue组件结构
```vue
<template>
  <!-- 模板区域 -->
</template>

<script setup>
// 组合式API
import { ref, computed } from 'vue'

// 变量定义
const loading = ref(false)

// 函数定义
const handleSubmit = () => {
  // 处理逻辑
}
</script>

<style scoped>
/* 样式区域 */
</style>
```

#### 组件命名
- 页面组件：
- 公共组件：
- 业务组件：

#### 状态管理
```javascript
// 使用Pinia的组合式API
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref('')
  
  const isLoggedIn = computed(() => !!token.value)
  
  const login = async (credentials) => {
    // 登录逻辑
  }
  
  return {
    user,
    token,
    isLoggedIn,
    login
  }
})
```

---

## 🔄 开发流程

### 1. 功能开发流程

#### 步骤1：需求分析
- 理解功能需求
- 设计数据模型
- 规划API接口
- 设计用户界面

#### 步骤2：后端开发
1. 创建数据表（如需要）
2. 编写控制器逻辑
3. 添加路由定义
4. 编写输入验证
5. 添加错误处理

#### 步骤3：前端开发
1. 创建页面组件
2. 编写API调用
3. 实现用户界面
4. 添加状态管理
5. 处理错误情况

#### 步骤4：联调测试
- 前后端接口对接
- 功能完整性测试
- 异常情况测试
- 性能优化

### 2. Git工作流

#### 分支命名
```bash
feature/add-user-profile      # 新功能
bugfix/fix-login-error        # 修复bug
hotfix/security-patch         # 紧急修复
docs/update-api-guide         # 文档更新
```

#### 提交信息规范
```bash
# 格式：类型: 简短描述

feat: 添加用户头像上传功能
fix: 修复登录页面样式问题
docs: 更新API文档说明
style: 格式化代码样式
refactor: 重构用户认证逻辑
test: 添加用户注册测试用例
```

---

## 🧪 测试指南

### 1. 后端测试

#### 安装测试依赖
```bash
npm install --save-dev jest supertest
```

#### 创建测试文件
```
backend/tests/
├── auth.test.js
├── qrcode.test.js
├── request.test.js
└── user.test.js
```

#### 示例测试代码
```javascript
// tests/auth.test.js
const request = require('supertest')
const app = require('../src/app')

describe('Auth API', () => {
  test('POST /api/auth/login - 成功登录', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'testpass123'
      })
    
    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('token')
    expect(response.body.user).toHaveProperty('username', 'testuser')
  })
})
```

### 2. 前端测试

#### 安装测试依赖
```bash
npm install --save-dev @vue/test-utils vitest
```

#### 创建测试文件
```
frontend/tests/
├── components/
├── views/
└── utils.test.js
```

---

## 🤝 贡献指南

### 1. 贡献流程

#### 步骤1：Fork项目
1. 访问项目GitHub页面
2. 点击Fork按钮
3. 克隆您的fork到本地

#### 步骤2：创建功能分支
```bash
git checkout -b feature/your-feature-name
```

#### 步骤3：开发功能
- 遵循代码规范
- 编写必要的测试
- 更新相关文档

#### 步骤4：提交更改
```bash
git add .
git commit -m "feat: 添加新功能描述"
git push origin feature/your-feature-name
```

#### 步骤5：创建Pull Request
1. 在GitHub上创建PR
2. 描述更改内容
3. 等待代码审查
4. 根据反馈修改
5. PR被合并

### 2. 代码审查标准

#### 功能性
- 代码能正常工作
- 处理了边界情况
- 有适当的错误处理

#### 可读性
- 代码清晰易懂
- 有必要的注释
- 命名合理

#### 性能
- 没有明显的性能问题
- 资源使用合理
- 考虑了扩展性

#### 安全性
- 输入验证完整
- 没有安全漏洞
- 敏感信息处理正确

---

## ❓ 常见问题

### Q1: 如何解决端口冲突？
**A**: 修改环境变量中的端口配置，或关闭占用端口的程序。

### Q2: 数据库文件权限问题？
**A**: 确保Node.js进程有权限读写数据库文件：
```bash
chmod 666 backend/data/movecar.db
```

### Q3: 前端热更新不工作？
**A**: 检查防火墙设置，确保Vite的HMR端口未被阻止。

### Q4: 如何解决跨域问题？
**A**: 开发环境已配置CORS，生产环境通过Nginx代理解决。

### Q5: 内存使用过高？
**A**: 
- 检查是否有内存泄漏
- 优化数据库查询
- 使用PM2的内存限制功能

---

## 📚 学习资源

### 官方文档
- [Node.js官方文档](https://nodejs.org/docs/)
- [Express.js官方文档](https://expressjs.com/)
- [Vue 3官方文档](https://v3.vuejs.org/)
- [SQLite官方文档](https://www.sqlite.org/docs.html)

### 教程资源
- [Node.js最佳实践](https://github.com/goldbergyoni/nodebestpractices)
- [Vue.js风格指南](https://v3.vuejs.org/style-guide/)
- [RESTful API设计指南](https://restfulapi.net/)

### 工具推荐
- **API测试**: Thunder Client, Postman
- **数据库管理**: SQLite Browser, DBeaver
- **性能分析**: clinic.js, 0x

---

## 📞 获得帮助

### 社区支持
- 查看项目Issues
- 参与技术讨论
- 提交Bug报告

### 技术文档
- 阅读项目文档
- 查看API文档
- 参考示例代码

### 联系维护者
- 通过GitHub Issues
- 邮件联系（如有提供）
- 参与项目讨论

---

**💡 提示**: 开发过程中遇到问题，先查看文档和已有的Issues，很可能已经有解决方案。如果没有，欢迎提交新的Issue讨论。
