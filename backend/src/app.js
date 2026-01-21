const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { cleanupOldData } = require('./services/cleanup');

const app = express();

app.use(cors());
app.use(express.json());

require('./routes')(app);

const frontendDist = path.join(__dirname, '../../frontend/dist');
const isProduction = fs.existsSync(frontendDist);

if (isProduction) {
  app.use(express.static(frontendDist));

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API not found' });
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} else {
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API not found' });
    }
    res.json({
      error: '前端未构建',
      message: '请访问前端开发服务器 http://127.0.0.1:5173 或先构建前端: cd frontend && npm run build'
    });
  });
}

app.use(require('./middlewares/errorHandler'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`服务器运行在 ${process.env.DOMAIN}`);
  
  cleanupOldData();
  setInterval(cleanupOldData, 24 * 60 * 60 * 1000);
});

module.exports = app;
