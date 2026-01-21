const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../data/movecar.db');

console.log('初始化数据库:', dbPath);

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS owners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS global_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    config_type VARCHAR(50) UNIQUE NOT NULL,
    config_value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS qrcodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    code_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    status BOOLEAN DEFAULT 1,
    expiry_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id VARCHAR(50) UNIQUE NOT NULL,
    qrcode_id INTEGER NOT NULL,
    mover_phone VARCHAR(20),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (qrcode_id) REFERENCES qrcodes(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL,
    sender_type VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_requests_request_id ON requests(request_id);
  CREATE INDEX IF NOT EXISTS idx_requests_qrcode_id ON requests(qrcode_id);
  CREATE INDEX IF NOT EXISTS idx_messages_request_id ON messages(request_id);
  CREATE INDEX IF NOT EXISTS idx_qrcodes_code_id ON qrcodes(code_id);
  CREATE INDEX IF NOT EXISTS idx_qrcodes_owner_id ON qrcodes(owner_id);
`);

console.log('数据库表创建完成');

const adminExists = db.prepare('SELECT id FROM owners WHERE username = ?').get('admin');

if (!adminExists) {
  const defaultPassword = bcrypt.hashSync('admin123', 10);
  const adminInfo = db.prepare(`
    INSERT INTO owners (username, password_hash, name, email, phone)
    VALUES (?, ?, ?, ?, ?)
  `).run('admin', defaultPassword, '管理员', 'admin@example.com', '13800000000');
  
  console.log('默认管理员账号创建完成');
  console.log('用户名: admin');
  console.log('密码: admin123');
  console.log('管理员ID:', adminInfo.lastInsertRowid);
} else {
  console.log('管理员账号已存在');
}

db.close();
console.log('数据库初始化完成');
