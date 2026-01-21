const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models/database');

const login = (req, res) => {
  try {
    const { username, password } = req.body;

    const user = db.prepare('SELECT * FROM owners WHERE username = ?').get(username);

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const role = username === 'admin' ? 'admin' : 'owner';

    const token = jwt.sign(
      { id: user.id, username: user.username, role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败' });
  }
};

const getMe = (req, res) => {
  try {
    const user = db.prepare('SELECT id, username, name, email, phone FROM owners WHERE id = ?').get(req.user.id);

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const role = req.user.username === 'admin' ? 'admin' : 'owner';

    res.json({ ...user, role });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
};

const changePassword = (req, res) => {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({ error: '请提供原密码和新密码' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ error: '新密码至少6位' });
    }

    const user = db.prepare('SELECT password_hash FROM owners WHERE id = ?').get(req.user.id);

    if (!bcrypt.compareSync(old_password, user.password_hash)) {
      return res.status(401).json({ error: '原密码错误' });
    }

    const password_hash = bcrypt.hashSync(new_password, 10);
    db.prepare('UPDATE owners SET password_hash = ? WHERE id = ?').run(password_hash, req.user.id);

    res.json({ message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({ error: '修改密码失败' });
  }
};

module.exports = { login, getMe, changePassword };
