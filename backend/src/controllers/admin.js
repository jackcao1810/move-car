const db = require('../models/database');

const getGlobalConfig = (req, res) => {
  try {
    const configs = db.prepare('SELECT config_type, config_value FROM global_configs').all();
    
    const configMap = {
      smtp_host: '',
      smtp_port: '',
      smtp_user: '',
      smtp_pass: '',
      smtp_secure: false,
      api_webhook_url: '',
      api_headers: '{}',
      api_key: '',
      api_enabled: false
    };
    
    configs.forEach(config => {
      if (config.config_type === 'smtp_secure' || config.config_type === 'api_enabled') {
        configMap[config.config_type] = config.config_value === '1' || config.config_value === 'true';
      } else if (config.config_type === 'api_headers') {
        configMap[config.config_type] = config.config_value || '{}';
      } else {
        configMap[config.config_type] = config.config_value || '';
      }
    });
    
    res.json(configMap);
  } catch (error) {
    console.error('获取全局配置错误:', error);
    res.status(500).json({ error: '获取全局配置失败' });
  }
};

const updateGlobalConfig = (req, res) => {
  try {
    const {
      smtp_host,
      smtp_port,
      smtp_user,
      smtp_pass,
      smtp_secure,
      api_webhook_url,
      api_headers,
      api_key,
      api_enabled
    } = req.body;
    
    let portValue = null;
    if (smtp_port !== undefined && smtp_port !== null && smtp_port !== '') {
      portValue = parseInt(String(smtp_port).replace(/\.0$/, ''), 10);
      if (isNaN(portValue)) portValue = null;
    }
    
    const configs = [
      { type: 'smtp_host', value: smtp_host || null },
      { type: 'smtp_port', value: portValue !== null ? String(portValue) : null },
      { type: 'smtp_user', value: smtp_user || null },
      { type: 'smtp_pass', value: smtp_pass || null },
      { type: 'smtp_secure', value: smtp_secure ? '1' : '0' },
      { type: 'api_webhook_url', value: api_webhook_url || null },
      { type: 'api_headers', value: typeof api_headers === 'string' ? api_headers : JSON.stringify(api_headers || {}) },
      { type: 'api_key', value: api_key || null },
      { type: 'api_enabled', value: api_enabled ? '1' : '0' }
    ];
    
    const upsert = db.prepare(`
      INSERT INTO global_configs (config_type, config_value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(config_type) DO UPDATE SET config_value = excluded.config_value, updated_at = CURRENT_TIMESTAMP
    `);
    
    const transaction = db.transaction(() => {
      configs.forEach(config => {
        upsert.run(config.type, config.value);
      });
    });
    
    transaction();
    
    res.json({ message: '全局配置更新成功' });
  } catch (error) {
    console.error('更新全局配置错误:', error);
    res.status(500).json({ error: '更新全局配置失败' });
  }
};

const testNotification = async (req, res) => {
  try {
    const testData = {
      request_id: 'test_request_id',
      qrcode_name: '测试车位',
      mover_phone: '13800000000',
      message: '这是一条测试通知',
      created_at: new Date().toISOString()
    };

    const mockOwner = {
      id: 0,
      name: '管理员',
      email: req.user.email || 'admin@example.com'
    };

    const { sendNotifications } = require('../services/api');
    const results = await sendNotifications(0, mockOwner, testData);

    let message = '测试通知发送完成';
    if (!results.email && results.emailError) {
      message += `，邮件错误：${results.emailError}`;
    }
    if (!results.api && results.apiError) {
      message += `，API错误：${results.apiError}`;
    }

    res.json({
      message,
      results: {
        email: results.email,
        api: results.api,
        emailError: results.emailError,
        apiError: results.apiError
      }
    });
  } catch (error) {
    console.error('测试通知错误:', error);
    res.status(500).json({ error: '测试通知失败: ' + error.message });
  }
};


module.exports = {
  getGlobalConfig,
  updateGlobalConfig,
  testNotification
};
