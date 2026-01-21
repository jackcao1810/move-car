const { generateRequestId } = require('../utils/id');
const db = require('../models/database');

const createRequest = (req, res) => {
  try {
    const { code_id, mover_phone, message } = req.body;

    const qrcode = db.prepare('SELECT * FROM qrcodes WHERE code_id = ?').get(code_id);

    if (!qrcode) {
      return res.status(404).json({ error: '二维码不存在' });
    }

    if (!qrcode.status) {
      return res.status(403).json({ error: '二维码已停用' });
    }

    if (qrcode.expiry_date && new Date(qrcode.expiry_date) < new Date()) {
      return res.status(403).json({ error: '二维码已过期' });
    }

    const request_id = generateRequestId();
    const result = db.prepare(`
      INSERT INTO requests (request_id, qrcode_id, mover_phone, message)
      VALUES (?, ?, ?, ?)
    `).run(request_id, qrcode.id, mover_phone || null, message);

    res.status(201).json({
      request_id,
      message: '挪车请求创建成功'
    });
  } catch (error) {
    console.error('创建挪车请求错误:', error);
    res.status(500).json({ error: '创建挪车请求失败' });
  }
};

const getRequest = (req, res) => {
  try {
    const { request_id } = req.params;

    const request = db.prepare(`
      SELECT r.*, q.name as qrcode_name, o.name as owner_name, o.email as owner_email, o.phone as owner_phone
      FROM requests r
      LEFT JOIN qrcodes q ON r.qrcode_id = q.id
      LEFT JOIN owners o ON q.owner_id = o.id
      WHERE r.request_id = ?
    `).get(request_id);

    if (!request) {
      return res.status(404).json({ error: '请求不存在' });
    }

    const messages = db.prepare(`
      SELECT * FROM messages WHERE request_id = ? ORDER BY created_at ASC
    `).all(request.id);

    res.json({ ...request, messages });
  } catch (error) {
    console.error('获取挪车请求错误:', error);
    res.status(500).json({ error: '获取挪车请求失败' });
  }
};

const getRequests = (req, res) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT r.*, q.name as qrcode_name
      FROM requests r
      LEFT JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE q.owner_id = ?
    `;
    const params = [req.user.id];

    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const requests = db.prepare(query).all(...params);

    const result = requests.map((r) => {
      const lastMessage = db.prepare(`
        SELECT * FROM messages WHERE request_id = ? ORDER BY created_at DESC LIMIT 1
      `).get(r.id);

      return {
        ...r,
        last_message: lastMessage || null
      };
    });

    res.json(result);
  } catch (error) {
    console.error('获取挪车请求列表错误:', error);
    res.status(500).json({ error: '获取挪车请求列表失败' });
  }
};

const getRequestsByOwner = async (req, res) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT r.*, q.name as qrcode_name
      FROM requests r
      LEFT JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE q.owner_id = ?
    `;
    const params = [req.user.id];

    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const requests = db.prepare(query).all(...params);

    const result = requests.map((r) => {
      const lastMessage = db.prepare(`
        SELECT * FROM messages WHERE request_id = ? ORDER BY created_at DESC LIMIT 1
      `).get(r.id);

      return {
        ...r,
        last_message: lastMessage || null
      };
    });

    res.json(result);
  } catch (error) {
    console.error('获取车主挪车请求列表错误:', error);
    res.status(500).json({ error: '获取挪车请求列表失败' });
  }
};

const getRequestDetail = (req, res) => {
  try {
    const { request_id } = req.params;

    const request = db.prepare(`
      SELECT r.*, q.name as qrcode_name, q.code_id
      FROM requests r
      LEFT JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE r.request_id = ?
    `).get(request_id);

    if (!request) {
      return res.status(404).json({ error: '请求不存在' });
    }

    const messages = db.prepare(`
      SELECT * FROM messages WHERE request_id = ? ORDER BY created_at ASC
    `).all(request.id);

    res.json({ ...request, messages });
  } catch (error) {
    console.error('获取请求详情错误:', error);
    res.status(500).json({ error: '获取请求详情失败' });
  }
};

const updateRequestStatus = (req, res) => {
  try {
    const { request_id } = req.params;
    const { status } = req.body;

    const request = db.prepare(`
      SELECT r.*
      FROM requests r
      LEFT JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE r.request_id = ? AND q.owner_id = ?
    `).get(request_id, req.user.id);

    if (!request) {
      return res.status(404).json({ error: '请求不存在' });
    }

    db.prepare('UPDATE requests SET status = ? WHERE id = ?').run(status, request.id);

    res.json({ message: '请求状态更新成功' });
  } catch (error) {
    console.error('更新请求状态错误:', error);
    res.status(500).json({ error: '更新请求状态失败' });
  }
};

const sendMessage = (req, res) => {
  try {
    const { request_id } = req.params;
    const { content } = req.body;

    const request = db.prepare(`
      SELECT r.*
      FROM requests r
      LEFT JOIN qrcodes q ON r.qrcode_id = q.id
      WHERE r.request_id = ?
    `).get(request_id);

    if (!request) {
      return res.status(404).json({ error: '请求不存在' });
    }

    const sender_type = req.user ? 'owner' : 'mover';
    db.prepare(`
      INSERT INTO messages (request_id, sender_type, content)
      VALUES (?, ?, ?)
    `).run(request.id, sender_type, content);

    res.json({ message: '消息发送成功' });
  } catch (error) {
    console.error('发送消息错误:', error);
    res.status(500).json({ error: '发送消息失败' });
  }
};

module.exports = {
  createRequest,
  getRequest,
  getRequests,
  getRequestsByOwner,
  getRequestDetail,
  updateRequestStatus,
  sendMessage
};
