const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../data/movecar.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

process.on('exit', () => {
  db.close();
});

module.exports = db;
