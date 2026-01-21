# 智能挪车通知系统 API 文档

## 系统概述

本系统是一个基于二维码的挪车通知系统，采用现代化RESTful API设计，支持车主、管理员和挪车用户三种角色，提供完整的二维码管理、挪车请求处理、实时消息通信和通知服务功能。

## 🔐 认证机制

系统使用JWT（JSON Web Token）进行身份认证，token有效期为7天。

### 获取Token
- 通过登录接口获取token
- 在请求头中添加：`Authorization: Bearer <token>`

### 权限角色
- **普通用户（owner）**: 只能管理自己的二维码和查看相关请求
- **管理员（admin）**: 拥有系统所有权限，可管理所有用户和全局配置

---

## 📋 API端点总览

| 模块 | 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|------|
| 认证 | `/api/auth/login` | POST | 用户登录 | 无 |
| 认证 | `/api/auth/me` | GET | 获取当前用户信息 | 需要 |
| 认证 | `/api/auth/change-password` | POST | 修改密码 | 需要 |
| 二维码 | `/api/owner/qrcodes` | GET | 获取车主二维码列表 | 需要 |
| 二维码 | `/api/owner/qrcodes` | POST | 创建二维码 | 需要 |
| 二维码 | `/api/owner/qrcodes/:id` | GET | 获取二维码详情 | 需要 |
| 二维码 | `/api/owner/qrcodes/:id` | PUT | 更新二维码 | 需要 |
| 二维码 | `/api/owner/qrcodes/:id` | DELETE | 删除二维码 | 需要 |
| 二维码 | `/api/owner/qrcodes/:id/qrcode-image` | GET | 生成二维码图片 | 需要 |
| 二维码 | `/api/qrcodes/:code_id/public` | GET | 获取二维码公开信息 | 无 |
| 请求 | `/api/requests` | POST | 创建挪车请求 | 无 |
| 请求 | `/api/requests/:request_id` | GET | 获取请求详情 | 无 |
| 请求 | `/api/requests/:request_id/messages` | POST | 发送消息（公开） | 无 |
| 请求 | `/api/owner/requests` | GET | 获取车主请求列表 | 需要 |
| 请求 | `/api/owner/requests/:request_id` | GET | 获取请求详情（车主） | 需要 |
| 请求 | `/api/owner/requests/:request_id/status` | PUT | 更新请求状态 | 需要 |
| 请求 | `/api/owner/requests/:request_id/messages` | POST | 发送消息（车主） | 需要 |
| 仪表盘 | `/api/owner/dashboard` | GET | 获取仪表盘数据 | 需要 |
| 配置 | `/api/owner/config` | GET | 获取API配置 | 需要 |
| 配置 | `/api/owner/config` | PUT | 更新API配置 | 需要 |
| 配置 | `/api/owner/config/test` | POST | 测试通知配置 | 需要 |
| 管理员 | `/api/admin/config` | GET | 获取全局配置 | 管理员 |
| 管理员 | `/api/admin/config` | PUT | 更新全局配置 | 管理员 |
| 管理员 | `/api/admin/config/test` | POST | 测试全局通知 | 管理员 |
| 管理员 | `/api/admin/owners` | GET | 获取车主列表 | 管理员 |
| 管理员 | `/api/admin/owners` | POST | 创建车主 | 管理员 |
| 管理员 | `/api/admin/owners/:id` | GET | 获取车主详情 | 管理员 |
| 管理员 | `/api/admin/owners/:id` | PUT | 更新车主信息 | 管理员 |
| 管理员 | `/api/admin/owners/:id` | DELETE | 删除车主 | 管理员 |

---

## 🔑 认证相关接口

### 1.1 用户登录
- **方法**: POST
- **路径**: `/api/auth/login`
- **描述**: 用户登录获取认证token
- **认证要求**: 无需认证
- **请求参数**:
```json
{
  "username": "string",  // 必填，用户名
  "password": "string"   // 必填，密码
}
```
- **成功响应** (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "zhangsan",
    "name": "张三",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "role": "owner"
  }
}
```
- **错误响应**:
  - `401`: 用户名或密码错误
  - `500`: 登录失败

### 1.2 获取当前用户信息
- **方法**: GET
- **路径**: `/api/auth/me`
- **描述**: 获取当前登录用户的信息
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **成功响应** (200):
```json
{
  "id": 1,
  "username": "zhangsan",
  "name": "张三",
  "email": "zhangsan@example.com",
  "phone": "13800138000",
  "role": "owner"
}
```
- **错误响应**:
  - `401`: 无效的认证令牌
  - `404`: 用户不存在
  - `500`: 获取用户信息失败

### 1.3 修改密码
- **方法**: POST
- **路径**: `/api/auth/change-password`
- **描述**: 修改用户密码
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **请求参数**:
```json
{
  "old_password": "string",  // 必填，原密码
  "new_password": "string"   // 必填，新密码（至少6位）
}
```
- **成功响应** (200):
```json
{
  "message": "密码修改成功"
}
```
- **错误响应**:
  - `400`: 参数错误或密码长度不足
  - `401`: 原密码错误或无效的认证令牌
  - `500`: 修改密码失败

---

## 📱 二维码相关接口

### 2.1 获取二维码列表（车主）
- **方法**: GET
- **路径**: `/api/owner/qrcodes`
- **描述**: 获取当前车主的所有二维码列表
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **成功响应** (200):
```json
[
  {
    "id": 1,
    "owner_id": 1,
    "code_id": "ABC123",
    "name": "家用车位",
    "status": 1,
    "expiry_date": "2024-12-31",
    "created_at": "2024-01-01 10:00:00",
    "request_count_today": 3
  }
]
```
- **错误响应**:
  - `401`: 无效的认证令牌
  - `500`: 获取二维码列表失败

### 2.2 创建二维码
- **方法**: POST
- **路径**: `/api/owner/qrcodes`
- **描述**: 创建新的二维码
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **请求参数**:
```json
{
  "name": "string",           // 必填，二维码名称
  "expiry_date": "YYYY-MM-DD" // 可选，有效期
}
```
- **成功响应** (201):
```json
{
  "id": 1,
  "code_id": "ABC123",
  "name": "家用车位",
  "expiry_date": "2024-12-31",
  "qrcode_url": "https://example.com/move/ABC123"
}
```
- **错误响应**:
  - `400`: 参数错误（名称不能为空）
  - `401`: 无效的认证令牌
  - `500`: 创建二维码失败

### 2.3 获取二维码信息（公开）
- **方法**: GET
- **路径**: `/api/qrcodes/:code_id/public`
- **描述**: 通过二维码代码获取二维码公开信息（扫码者使用）
- **认证要求**: 无需认证
- **路径参数**: `code_id` - 二维码代码
- **成功响应** (200):
```json
{
  "id": 1,
  "code_id": "ABC123",
  "name": "家用车位",
  "owner_name": "张三"
}
```
- **错误响应**:
  - `403`: 二维码已停用或已过期
  - `404`: 二维码不存在
  - `500`: 获取二维码失败

---

## 📋 挪车请求相关接口

### 3.1 创建挪车请求
- **方法**: POST
- **路径**: `/api/requests`
- **描述**: 创建挪车请求（扫码者使用）
- **认证要求**: 无需认证
- **请求参数**:
```json
{
  "code_id": "string",      // 必填，二维码代码
  "mover_phone": "string",  // 可选，请求者手机号
  "message": "string"       // 必填，留言信息
}
```
- **成功响应** (201):
```json
{
  "request_id": "REQ123456",
  "message": "挪车请求创建成功"
}
```
- **错误响应**:
  - `400`: 参数错误（手机号格式不正确或留言为空）
  - `403`: 二维码已停用或已过期
  - `404`: 二维码不存在
  - `500`: 创建挪车请求失败

### 3.2 获取挪车请求详情（公开）
- **方法**: GET
- **路径**: `/api/requests/:request_id`
- **描述**: 获取挪车请求的详细信息
- **认证要求**: 无需认证
- **路径参数**: `request_id` - 请求ID
- **成功响应** (200):
```json
{
  "id": 1,
  "request_id": "REQ123456",
  "qrcode_id": 1,
  "mover_phone": "13800138000",
  "message": "请挪一下车，谢谢",
  "status": "pending",
  "created_at": "2024-01-01 10:00:00",
  "qrcode_name": "家用车位",
  "owner_name": "张三",
  "owner_email": "zhangsan@example.com",
  "owner_phone": "13900139000",
  "messages": []
}
```
- **错误响应**:
  - `404`: 请求不存在
  - `500`: 获取挪车请求失败

### 3.3 获取车主的挪车请求列表
- **方法**: GET
- **路径**: `/api/owner/requests`
- **描述**: 获取当前车主的所有挪车请求
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **查询参数**: `status` - 可选，按状态筛选（pending/completed）
- **成功响应** (200):
```json
[
  {
    "id": 1,
    "request_id": "REQ123456",
    "mover_phone": "13800138000",
    "message": "请挪一下车",
    "status": "pending",
    "created_at": "2024-01-01 10:00:00",
    "qrcode_name": "家用车位",
    "last_message": {
      "id": 1,
      "content": "好的，马上下来",
      "sender_type": "owner",
      "created_at": "2024-01-01 10:05:00"
    }
  }
]
```
- **错误响应**:
  - `401`: 无效的认证令牌
  - `500`: 获取挪车请求列表失败

---

## 💬 消息相关接口

### 4.1 发送消息（公开）
- **方法**: POST
- **路径**: `/api/requests/:request_id/messages`
- **描述**: 向挪车请求发送消息（扫码者使用）
- **认证要求**: 无需认证
- **路径参数**: `request_id` - 请求ID
- **请求参数**:
```json
{
  "content": "string"  // 必填，消息内容
}
```
- **成功响应** (200):
```json
{
  "message": "消息发送成功"
}
```
- **错误响应**:
  - `400`: 参数错误（消息内容不能为空）
  - `404`: 请求不存在
  - `500`: 发送消息失败

### 4.2 发送消息（车主）
- **方法**: POST
- **路径**: `/api/owner/requests/:request_id/messages`
- **描述**: 向挪车请求发送消息（车主回复）
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **路径参数**: `request_id` - 请求ID
- **请求参数**:
```json
{
  "content": "string"  // 必填，消息内容
}
```
- **成功响应** (200):
```json
{
  "message": "消息发送成功"
}
```
- **错误响应**:
  - `400`: 参数错误（消息内容不能为空）
  - `401`: 无效的认证令牌
  - `404`: 请求不存在
  - `500`: 发送消息失败

---

## 📊 仪表盘相关接口

### 5.1 获取仪表盘数据
- **方法**: GET
- **路径**: `/api/owner/dashboard`
- **描述**: 获取车主的仪表盘统计数据
- **认证要求**: 需要用户认证
- **请求头**: `Authorization: Bearer <token>`
- **成功响应** (200):
```json
{
  "stats": {
    "total_qrcodes": 5,
    "active_qrcodes": 4,
    "today_requests": 3,
    "pending_requests": 2
  },
  "recent_requests": [
    {
      "id": 1,
      "request_id": "REQ123456",
      "mover_phone": "13800138000",
      "message": "请挪一下车",
      "created_at": "2024-01-01 10:00:00",
      "status": "pending",
      "qrcode_name": "家用车位"
    }
  ]
}
```
- **错误响应**:
  - `401`: 无效的认证令牌
  - `500`: 获取仪表盘数据失败

---

## ⚙️ 管理员接口

### 7.1 获取全局配置
- **方法**: GET
- **路径**: `/api/admin/config`
- **描述**: 获取系统全局配置（SMTP、API等）
- **认证要求**: 需要管理员认证
- **请求头**: `Authorization: Bearer <token>`
- **成功响应** (200):
```json
{
  "smtp_host": "smtp.example.com",
  "smtp_port": "587",
  "smtp_user": "user@example.com",
  "smtp_pass": "password",
  "smtp_secure": false,
  "api_webhook_url": "https://api.example.com/webhook",
  "api_headers": "{\"Authorization\": \"Bearer token\"}",
  "api_key": "api_key_here",
  "api_enabled": true
}
```
- **错误响应**:
  - `401`: 无效的认证令牌
  - `403`: 需要管理员权限
  - `500`: 获取全局配置失败

### 7.2 更新全局配置
- **方法**: PUT
- **路径**: `/api/admin/config`
- **描述**: 更新系统全局配置
- **认证要求**: 需要管理员认证
- **请求头**: `Authorization: Bearer <token>`
- **请求参数**:
```json
{
  "smtp_host": "string",        // 可选，SMTP服务器地址
  "smtp_port": "string",        // 可选，SMTP端口
  "smtp_user": "string",        // 可选，SMTP用户名
  "smtp_pass": "string",        // 可选，SMTP密码
  "smtp_secure": true/false,    // 可选，是否使用SSL
  "api_webhook_url": "string",  // 可选，API Webhook URL
  "api_headers": {},            // 可选，API请求头
  "api_key": "string",          // 可选，API密钥
  "api_enabled": true/false     // 可选，是否启用API
}
```
- **成功响应** (200):
```json
{
  "message": "全局配置更新成功"
}
```
- **错误响应**:
  - `400`: 参数错误
  - `401`: 无效的认证令牌
  - `403`: 需要管理员权限
  - `500`: 更新全局配置失败

### 7.3 测试全局通知
- **方法**: POST
- **路径**: `/api/admin/config/test`
- **描述**: 测试全局通知配置
- **认证要求**: 需要管理员认证
- **请求头**: `Authorization: Bearer <token>`
- **成功响应** (200):
```json
{
  "message": "测试通知发送完成",
  "results": {
    "email": true,
    "api": true,
    "emailError": null,
    "apiError": null
  }
}
```
- **错误响应**:
  - `401`: 无效的认证令牌
  - `403`: 需要管理员权限
  - `500`: 测试通知失败

---

## 📊 数据模型

### 用户角色
- **admin**: 管理员，拥有所有权限
- **owner**: 车主，只能管理自己的数据

### 二维码状态
- `status = 1`: 启用
- `status = 0`: 停用

### 挪车请求状态
- **pending**: 待处理
- **completed**: 已完成

### 消息发送者类型
- **owner**: 车主发送的消息
- **mover**: 请求挪车者发送的消息

---

## 🔄 完整业务流程示例

### 场景：完整的挪车请求处理流程

#### 1. 管理员初始化系统
```bash
# 管理员登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# 配置全局SMTP（管理员操作）
curl -X PUT http://localhost:3000/api/admin/config \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "smtp_host": "smtp.qq.com",
    "smtp_port": "465",
    "smtp_user": "admin@qq.com",
    "smtp_pass": "authorization_code",
    "smtp_secure": true
  }'

# 创建车主账号（管理员操作）
curl -X POST http://localhost:3000/api/admin/owners \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "zhangsan",
    "password": "123456",
    "name": "张三",
    "email": "zhangsan@example.com",
    "phone": "13800138000"
  }'
```

#### 2. 车主创建二维码
```bash
# 车主登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "zhangsan",
    "password": "123456"
  }'

# 创建二维码
curl -X POST http://localhost:3000/api/owner/qrcodes \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "家用车位",
    "expiry_date": "2024-12-31"
  }'

# 生成二维码图片
curl -X GET http://localhost:3000/api/owner/qrcodes/1/qrcode-image \
  -H "Authorization: Bearer OWNER_TOKEN"
```

#### 3. 扫码者创建挪车请求
```bash
# 扫码获取二维码信息
curl -X GET http://localhost:3000/api/qrcodes/ABC123/public

# 创建挪车请求
curl -X POST http://localhost:3000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "code_id": "ABC123",
    "mover_phone": "13800138000",
    "message": "请挪一下车，谢谢！"
  }'
```

#### 4. 实时消息沟通
```bash
# 扫码者发送消息
curl -X POST http://localhost:3000/api/requests/REQ123456/messages \
  -H "Content-Type: application/json" \
  -d '{
    "content": "您好，我需要出去，能挪一下车吗？"
  }'

# 车主回复消息
curl -X POST http://localhost:3000/api/owner/requests/REQ123456/messages \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "好的，我马上下来，请稍等。"
  }'
```

#### 5. 完成处理
```bash
# 车主标记完成
curl -X PUT http://localhost:3000/api/owner/requests/REQ123456/status \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed"
  }'
```

---

## ⚡ 性能特性

### 优化特点
1. **静默更新机制**：消息轮询不触发页面刷新
2. **数据库索引优化**：关键字段建立索引
3. **连接超时控制**：防止长时间等待
4. **数据自动清理**：30天后自动清理老旧数据
5. **前端构建优化**：代码压缩和资源优化

### 安全特性
1. **JWT无状态认证**：token有效期7天
2. **输入参数验证**：防止注入攻击
3. **错误信息脱敏**：不暴露系统内部信息
4. **管理员权限控制**：严格的角色权限验证
5. **数据权限隔离**：用户只能访问自己的数据

---

## 📚 相关文档

- [用户使用手册](user-guide.md) - 详细使用说明
- [SMTP配置指南](smtp-config.md) - 邮件配置详解
- [API Webhook集成指南](api-webhook.md) - 企业集成说明
- [部署文档](deployment.md) - 生产环境部署
- [开发指南](development.md) - 开发环境搭建
- [FAQ](faq.md) - 常见问题解答

---

这份API文档涵盖了系统的所有接口，提供了详细的请求/响应示例和错误处理说明，可以作为前后端开发集成的完整参考。