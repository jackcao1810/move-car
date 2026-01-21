const bcrypt = require('bcryptjs');
const db = require('../models/database');
const { sendNotifications } = require('../services/api');

const createOwner = async (req, res) => {
  try {
    const { username, password, name, email, phone } = req.body;

    const password_hash = bcrypt.hashSync(password, 10);

    const result = db.prepare(`
      INSERT INTO owners (username, password_hash, name, email, phone)
      VALUES (?, ?, ?, ?, ?)
    `).run(username, password_hash, name, email || null, phone || null);

    res.status(201).json({
      id: result.lastInsertRowid,
      username,
      name,
      email,
      phone
    });
  } catch (error) {
    console.error('创建车主错误:', error);
    if (error.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: '用户名已存在' });
    }
    res.status(500).json({ error: '创建车主失败' });
  }
};

const getOwners = (req, res) => {
  try {
    const owners = db.prepare(`
      SELECT id, username, name, email, phone, created_at
      FROM owners
      WHERE username != 'admin'
      ORDER BY created_at DESC
    `).all();

    const ownersWithCounts = owners.map(owner => {
      const qrcodeCount = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE owner_id = ?').get(owner.id).count;
      const requestCount = db.prepare(`
        SELECT COUNT(*) as count FROM requests r
        JOIN qrcodes q ON r.qrcode_id = q.id
        WHERE q.owner_id = ?
      `).get(owner.id).count;

      return {
        ...owner,
        qrcode_count: qrcodeCount,
        request_count: requestCount
      };
    });

    res.json(ownersWithCounts);
  } catch (error) {
    console.error('获取车主列表错误:', error);
    res.status(500).json({ error: '获取车主列表失败' });
  }
};

const getOwner = (req, res) => {
  try {
    const { id } = req.params;

    const owner = db.prepare(`
      SELECT id, username, name, email, phone, created_at
      FROM owners
      WHERE id = ?
    `).get(id);

    if (!owner) {
      return res.status(404).json({ error: '车主不存在' });
    }

    const qrcodeCount = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE owner_id = ?').get(id).count;
    const requestCount = db.prepare(`
      SELECT COUNT(*) as count FROM requests r
      JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE q.owner_id = ?
    `).get(id).count;

    res.json({ ...owner, qrcode_count: qrcodeCount, request_count: requestCount });
  } catch (error) {
    console.error('获取车主详情错误:', error);
    res.status(500).json({ error: '获取车主详情失败' });
  }
};

const updateOwner = (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, password } = req.body;

    const owner = db.prepare('SELECT * FROM owners WHERE id = ?').get(id);

    if (!owner) {
      return res.status(404).json({ error: '车主不存在' });
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (email !== undefined) {
      updates.push('email = ?');
      values.push(email || null);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone || null);
    }
    if (password !== undefined) {
      updates.push('password_hash = ?');
      values.push(bcrypt.hashSync(password, 10));
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有提供更新字段' });
    }

    values.push(id);
    db.prepare(`UPDATE owners SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    res.json({ message: '车主信息更新成功' });
  } catch (error) {
    console.error('更新车主信息错误:', error);
    res.status(500).json({ error: '更新车主信息失败' });
  }
};

const deleteOwner = (req, res) => {
  try {
    const { id } = req.params;

    const owner = db.prepare('SELECT * FROM owners WHERE id = ?').get(id);

    if (!owner) {
      return res.status(404).json({ error: '车主不存在' });
    }

    db.prepare('DELETE FROM owners WHERE id = ?').run(id);

    res.json({ message: '车主删除成功' });
  } catch (error) {
    console.error('删除车主错误:', error);
    res.status(500).json({ error: '删除车主失败' });
  }
};

const getDashboardStats = (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const totalQrcodes = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE owner_id = ?').get(req.user.id).count;
    const activeQrcodes = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE owner_id = ? AND status = 1').get(req.user.id).count;
    const todayRequests = db.prepare(`
      SELECT COUNT(*) as count FROM requests r
      JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE q.owner_id = ? AND DATE(r.created_at) = ?
    `).get(req.user.id, today).count;
    const pendingRequests = db.prepare(`
      SELECT COUNT(*) as count FROM requests r
      JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE q.owner_id = ? AND r.status = 'pending'
    `).get(req.user.id).count;

    const recentRequests = db.prepare(`
      SELECT r.id, r.request_id, r.mover_phone, r.message, r.created_at, r.status, q.name as qrcode_name
      FROM requests r
      JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE q.owner_id = ?
      ORDER BY r.created_at DESC
      LIMIT 5
    `).all(req.user.id);

    res.json({
      stats: {
        total_qrcodes: totalQrcodes,
        active_qrcodes: activeQrcodes,
        today_requests: todayRequests,
        pending_requests: pendingRequests
      },
      recent_requests: recentRequests
    });
  } catch (error) {
    console.error('获取仪表盘数据错误:', error);
    res.status(500).json({ error: '获取仪表盘数据失败' });
  }
};

const getApiConfig = (req, res) => {
  try {
    const apiConfig = db.prepare('SELECT * FROM api_configs WHERE owner_id = ?').get(req.user.id);

    if (!apiConfig) {
      return res.json({
        webhook_url: '',
        headers: '{}',
        api_key: '',
        enabled: false
      });
    }

    res.json({
      id: apiConfig.id,
      webhook_url: apiConfig.webhook_url,
      headers: apiConfig.headers || '{}',
      api_key: apiConfig.api_key,
      enabled: !!apiConfig.enabled
    });
  } catch (error) {
    console.error('获取API配置错误:', error);
    res.status(500).json({ error: '获取API配置失败' });
  }
};

const updateApiConfig = (req, res) => {
  try {
    const { webhook_url, headers, api_key, enabled } = req.body;

    const existingConfig = db.prepare('SELECT * FROM api_configs WHERE owner_id = ?').get(req.user.id);

    if (existingConfig) {
      db.prepare(`
        UPDATE api_configs
        SET webhook_url = ?, headers = ?, api_key = ?, enabled = ?
        WHERE owner_id = ?
      `).run(
        webhook_url || null,
        typeof headers === 'string' ? headers : JSON.stringify(headers),
        api_key || null,
        enabled ? 1 : 0,
        req.user.id
      );
    } else {
      db.prepare(`
        INSERT INTO api_configs (owner_id, webhook_url, headers, api_key, enabled)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        req.user.id,
        webhook_url || null,
        typeof headers === 'string' ? headers : JSON.stringify(headers),
        api_key || null,
        enabled ? 1 : 0
      );
    }

    res.json({ message: 'API配置更新成功' });
  } catch (error) {
    console.error('更新API配置错误:', error);
    res.status(500).json({ error: '更新API配置失败' });
  }
};

const testNotification = async (req, res) => {
  try {
    const owner = db.prepare('SELECT * FROM owners WHERE id = ?').get(req.user.id);

    const globalConfig = db.prepare('SELECT config_type, config_value FROM global_configs').all();
    const configMap = {};
    globalConfig.forEach(config => {
      configMap[config.config_type] = config.config_value;
    });

    console.log('测试通知 - 车主信息:', {
      id: owner.id,
      email: owner.email,
      hasGlobalSmtp: !!(configMap.smtp_host && configMap.smtp_user && configMap.smtp_pass)
    });
    
    const testData = {
      request_id: 'test_request_id',
      qrcode_name: '测试车位',
      mover_phone: '13800000000',
      message: '这是一条测试通知',
      created_at: new Date().toISOString()
    };

    console.log('测试通知数据:', testData);

    const results = await sendNotifications(req.user.id, owner, testData, configMap);

    res.json({
      message: '测试通知发送完成',
      results
    });
  } catch (error) {
    console.error('测试通知错误:', error);
    res.status(500).json({ error: '测试通知失败' });
  }
};

const getGlobalConfig = (req, res) => {
  try {
    const configs = db.prepare('SELECT config_type, config_value FROM global_configs').all();
    
    const configMap = {
      smtp_host: '',
      smtp_port: '',
      smtp_user: '',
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
    
    const configs = [
      { type: 'smtp_host', value: smtp_host || null },
      { type: 'smtp_port', value: smtp_port || null },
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

module.exports = {
  createOwner,
  getOwners,
  getOwner,
  updateOwner,
  deleteOwner,
  getDashboardStats,
  getApiConfig,
  updateApiConfig,
  testNotification,
  getGlobalConfig,
  updateGlobalConfig
};
