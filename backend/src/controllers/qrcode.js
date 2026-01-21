const { generateCodeId } = require('../utils/id');
const QRCode = require('qrcode');
const db = require('../models/database');

const getQrcodes = (req, res) => {
  try {
    const qrcodes = db.prepare(`
      SELECT q.*, 
        (SELECT COUNT(*) FROM requests r WHERE r.qrcode_id = q.id AND DATE(r.created_at) = DATE('now')) as request_count_today
      FROM qrcodes q 
      WHERE q.owner_id = ? 
      ORDER BY q.created_at DESC
    `).all(req.user.id);

    res.json(qrcodes);
  } catch (error) {
    console.error('获取二维码列表错误:', error);
    res.status(500).json({ error: '获取二维码列表失败' });
  }
};

const getQrcode = (req, res) => {
  try {
    const { id } = req.params;

    const qrcode = db.prepare(`
      SELECT q.*, o.name as owner_name
      FROM qrcodes q
      LEFT JOIN owners o ON q.owner_id = o.id
      WHERE q.id = ? AND q.owner_id = ?
    `).get(id, req.user.id);

    if (!qrcode) {
      return res.status(404).json({ error: '二维码不存在' });
    }

    res.json(qrcode);
  } catch (error) {
    console.error('获取二维码详情错误:', error);
    res.status(500).json({ error: '获取二维码详情失败' });
  }
};

const getQrcodeByCodeId = (req, res) => {
  try {
    const { code_id } = req.params;

    const qrcode = db.prepare(`
      SELECT q.*, o.name as owner_name
      FROM qrcodes q
      LEFT JOIN owners o ON q.owner_id = o.id
      WHERE q.code_id = ?
    `).get(code_id);

    if (!qrcode) {
      return res.status(404).json({ error: '二维码不存在' });
    }

    if (!qrcode.status) {
      return res.status(403).json({ error: '二维码已停用' });
    }

    if (qrcode.expiry_date && new Date(qrcode.expiry_date) < new Date()) {
      return res.status(403).json({ error: '二维码已过期' });
    }

    res.json({
      id: qrcode.id,
      code_id: qrcode.code_id,
      name: qrcode.name,
      owner_name: qrcode.owner_name
    });
  } catch (error) {
    console.error('通过code_id获取二维码错误:', error);
    res.status(500).json({ error: '获取二维码失败' });
  }
};

const createQrcode = async (req, res) => {
  try {
    const { name, expiry_date } = req.body;
    const code_id = generateCodeId();

    const result = db.prepare(`
      INSERT INTO qrcodes (owner_id, code_id, name, expiry_date)
      VALUES (?, ?, ?, ?)
    `).run(req.user.id, code_id, name, expiry_date || null);

    res.status(201).json({
      id: result.lastInsertRowid,
      code_id,
      name,
      expiry_date,
      qrcode_url: `${process.env.DOMAIN}/move/${code_id}`
    });
  } catch (error) {
    console.error('创建二维码错误:', error);
    res.status(500).json({ error: '创建二维码失败' });
  }
};

const updateQrcode = (req, res) => {
  try {
    const { id } = req.params;
    const { name, status, expiry_date } = req.body;

    const qrcode = db.prepare('SELECT * FROM qrcodes WHERE id = ? AND owner_id = ?').get(id, req.user.id);

    if (!qrcode) {
      return res.status(404).json({ error: '二维码不存在' });
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status ? 1 : 0);
    }
    if (expiry_date !== undefined) {
      updates.push('expiry_date = ?');
      values.push(expiry_date || null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有提供更新字段' });
    }

    values.push(id);
    db.prepare(`UPDATE qrcodes SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    res.json({ message: '二维码更新成功' });
  } catch (error) {
    console.error('更新二维码错误:', error);
    res.status(500).json({ error: '更新二维码失败' });
  }
};

const deleteQrcode = (req, res) => {
  try {
    const { id } = req.params;

    const qrcode = db.prepare('SELECT * FROM qrcodes WHERE id = ? AND owner_id = ?').get(id, req.user.id);

    if (!qrcode) {
      return res.status(404).json({ error: '二维码不存在' });
    }

    db.prepare('DELETE FROM qrcodes WHERE id = ?').run(id);

    res.json({ message: '二维码删除成功' });
  } catch (error) {
    console.error('删除二维码错误:', error);
    res.status(500).json({ error: '删除二维码失败' });
  }
};

const generateQrcodeImage = async (req, res) => {
  try {
    const { id } = req.params;

    const qrcode = db.prepare('SELECT code_id FROM qrcodes WHERE id = ? AND owner_id = ?').get(id, req.user.id);

    if (!qrcode) {
      return res.status(404).json({ error: '二维码不存在' });
    }

    const qrcodeUrl = `${process.env.DOMAIN}/move/${qrcode.code_id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrcodeUrl, {
      width: 300,
      margin: 2
    });

    res.json({ qrcode_url: qrcodeUrl, qrcode_image: qrCodeDataUrl });
  } catch (error) {
    console.error('生成二维码图片错误:', error);
    res.status(500).json({ error: '生成二维码图片失败' });
  }
};

module.exports = {
  getQrcodes,
  getQrcode,
  getQrcodeByCodeId,
  createQrcode,
  updateQrcode,
  deleteQrcode,
  generateQrcodeImage
};
