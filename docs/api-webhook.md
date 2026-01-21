# API Webhook集成指南

本指南详细介绍如何将智能挪车通知系统集成到企业微信、钉钉等第三方平台，实现多渠道通知。

## 🔗 支持的集成平台

### 1. 企业微信 ⭐ 推荐
- **优点**: 免费、稳定、配置简单
- **功能**: 群机器人消息、应用消息
- **适用场景**: 企业内部通知

### 2. 钉钉 ⭐ 推荐
- **优点**: 免费、功能丰富、支持卡片消息
- **功能**: 群机器人、工作通知
- **适用场景**: 企业内部通知

### 3. 飞书
- **优点**: 界面美观、功能强大
- **功能**: 群机器人、消息卡片
- **适用场景**: 企业内部通知

### 4. 自定义Webhook
- **优点**: 灵活、可对接任意系统
- **功能**: HTTP POST请求
- **适用场景**: 开发者自定义集成

---

## 📋 通用配置说明

### Webhook请求格式
系统发送的Webhook请求格式如下：

**请求方法**: POST
**Content-Type**: application/json

**请求体示例**:
```json
{
  "request_id": "REQ123456",
  "qrcode_name": "A区1号车位",
  "mover_phone": "13800138000",
  "message": "请挪一下车，谢谢！",
  "link": "https://movecar.yourdomain.com/owner/requests/REQ123456",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### 字段说明
| 字段名 | 类型 | 说明 |
|--------|------|------|
| request_id | string | 请求唯一标识 |
| qrcode_name | string | 二维码名称（车位位置） |
| mover_phone | string | 挪车人电话（可选） |
| message | string | 留言内容 |
| link | string | 查看详情的链接 |
| timestamp | string | 请求时间（ISO格式） |

---

## 🏢 企业微信集成

### 方法一：群机器人（推荐）

#### 步骤1：创建群机器人
1. 打开企业微信群聊
2. 点击右上角【...】→【群机器人】
3. 点击【添加机器人】
4. 输入机器人名称（如：挪车通知）
5. 点击【添加】

#### 步骤2：获取Webhook地址
机器人创建成功后，会显示Webhook地址，格式如下：
```
https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxxxx-xxxxxx-xxxxxx
```

#### 步骤3：系统配置
在管理员后台配置：
- **启用API通知**: 勾选
- **Webhook URL**: 刚才获取的地址
- **API Key**: 留空
- **自定义Headers**: 留空

#### 步骤4：测试发送
点击【发送测试通知】验证配置是否成功。

---

### 方法二：企业应用

#### 步骤1：创建应用
1. 登录企业微信管理后台：https://work.weixin.qq.com/
2. 进入【应用管理】→【创建应用】
3. 填写应用信息：
   - 应用名称：挪车通知
   - 应用logo：上传应用图标
   - 可见范围：选择可使用的人员
4. 记录AgentId和Secret

#### 步骤2：获取AccessToken
需要额外开发获取AccessToken的逻辑，建议使用群机器人方式更简单。

---

## 📱 钉钉集成

### 方法一：群机器人（推荐）

#### 步骤1：创建群机器人
1. 打开钉钉群聊
2. 点击右上角【群设置】→【智能群助手】
3. 点击【添加机器人】→【自定义】
4. 输入机器人名称（如：挪车通知）
5. 选择安全设置（推荐加签方式）
6. 点击【完成】

#### 步骤2：获取Webhook信息
机器人创建成功后，会显示：
- Webhook地址
- 加签密钥（如选择加签方式）

#### 步骤3：系统配置
在管理员后台配置：
- **启用API通知**: 勾选
- **Webhook URL**: 钉钉提供的地址
- **API Key**: 如果选择加签方式，填写加签密钥
- **自定义Headers**: 留空

#### 钉钉Webhook地址格式
```
https://oapi.dingtalk.com/robot/send?access_token=xxxxx
```

---

### 方法二：钉钉工作通知

#### 步骤1：创建钉钉应用
1. 登录钉钉开发者平台：https://open-dev.dingtalk.com/
2. 点击【应用开发】→【企业内部应用】
3. 点击【创建应用】
4. 填写应用信息
5. 记录AppKey和AppSecret

#### 步骤2：配置权限
添加以下权限：
- 工作通知消息
- 企业内机器人发送消息

---

## 🚀 飞书集成

### 步骤1：创建群机器人
1. 打开飞书群聊
2. 点击右上角【...】→【群机器人】
3. 点击【添加机器人】→【自定义机器人】
4. 输入机器人名称和描述
5. 点击【添加】

### 步骤2：获取Webhook地址
机器人创建成功后，会显示Webhook地址。

### 步骤3：系统配置
- **Webhook URL**: 飞书提供的地址
- 其他配置保持默认即可

---

## 🔧 自定义Webhook集成

### 基本配置
如果您的系统支持接收HTTP POST请求，可以配置自定义Webhook：

#### 系统配置
- **启用API通知**: 勾选
- **Webhook URL**: 您的接收地址
- **API Key**: 可选，用于验证
- **自定义Headers**: 可选，添加自定义头

#### 接收端示例（Node.js）
```javascript
const express = require('express');
const app = express();

app.use(express.json());

app.post('/webhook/movecar', (req, res) => {
  const { request_id, qrcode_name, mover_phone, message, link, timestamp } = req.body;
  
  console.log('收到挪车通知:', {
    request_id,
    qrcode_name,
    mover_phone,
    message,
    link,
    timestamp
  });
  
  // 处理通知逻辑
  // ...
  
  res.status(200).json({ message: '通知已接收' });
});

app.listen(3001, () => {
  console.log('Webhook服务运行在端口3001');
});
```

---

## 📊 各平台对比

| 平台 | 免费额度 | 配置难度 | 消息类型 | 推荐度 |
|------|----------|----------|----------|--------|
| 企业微信 | 无限 | ⭐ | 文本 | ⭐⭐⭐⭐⭐ |
| 钉钉 | 无限 | ⭐ | 文本/卡片 | ⭐⭐⭐⭐⭐ |
| 飞书 | 无限 | ⭐⭐ | 文本/卡片 | ⭐⭐⭐⭐ |
| 自定义 | 取决于服务 | ⭐⭐⭐ | 任意格式 | ⭐⭐⭐⭐ |

---

## ⚙️ 高级配置

### 1. 自定义Headers配置
如果您的Webhook需要特殊认证，可以配置自定义Headers：

```json
{
  "Authorization": "Bearer your-token",
  "X-Custom-Header": "custom-value",
  "Content-Type": "application/json"
}
```

### 2. API Key验证
在请求头中添加API Key验证：
```
Authorization: Bearer your-api-key
X-API-Key: your-api-key
```

### 3. 重试机制
系统内置重试机制：
- 失败后记录详细错误
- 支持手动重新测试
- 不自动重试，避免重复通知

---

## 🔍 常见问题排查

### 1. "请求失败"错误

**可能原因**：
- Webhook地址错误
- 网络连接问题
- 目标服务器不可访问

**解决方法**：
- 检查URL是否正确
- 测试网络连通性
- 查看目标服务器状态

### 2. "认证失败"错误

**可能原因**：
- API Key错误
- Headers配置不正确
- 认证方式不匹配

**解决方法**：
- 确认API Key正确
- 检查Headers格式
- 查看目标服务文档

### 3. 消息格式错误

**可能原因**：
- JSON格式不正确
- 必需字段缺失
- 数据类型不匹配

**解决方法**：
- 验证JSON格式
- 检查必需字段
- 确认数据类型

---

## 🛡️ 安全建议

### 1. Webhook地址保护
- 使用HTTPS协议
- 添加认证机制
- 限制IP访问（如适用）

### 2. 数据验证
- 验证请求来源
- 检查数据完整性
- 防止重复通知

### 3. 监控建议
- 记录所有Webhook调用
- 监控失败率
- 设置告警机制

---

## 📈 最佳实践

1. **选择稳定的平台**（推荐企业微信/钉钉）
2. **配置备用通知方式**（邮件+Webhook）
3. **测试配置正确性**
4. **监控发送状态**
5. **定期检查日志**

---

## 🔗 集成示例

### 企业微信消息格式
系统会自动将Webhook数据格式化为企业微信支持的格式：

```json
{
  "msgtype": "text",
  "text": {
    "content": "【挪车通知】\n车位：A区1号车位\n电话：13800138000\n留言：请挪一下车，谢谢！\n时间：2024-01-01 12:00\n查看详情：https://movecar.yourdomain.com/owner/requests/REQ123456"
  }
}
```

### 钉钉消息格式
系统会自动格式化为钉钉支持的格式：

```json
{
  "msgtype": "text",
  "text": {
    "content": "【挪车通知】\n车位：A区1号车位\n电话：13800138000\n留言：请挪一下车，谢谢！\n时间：2024-01-01 12:00\n查看详情：https://movecar.yourdomain.com/owner/requests/REQ123456"
  },
  "at": {
    "isAtAll": false
  }
}
```

---

## 📞 技术支持

如遇到集成问题：
1. 查看目标平台的官方文档
2. 检查Webhook地址和认证信息
3. 使用测试功能验证配置
4. 查看系统日志获取详细错误信息
5. 联系目标平台技术支持

**提示**：配置完成后务必点击【发送测试通知】验证功能是否正常。
