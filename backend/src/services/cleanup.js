const db = require('../models/database');

const cleanupOldData = () => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const cutoffDate = thirtyDaysAgo.toISOString();

    const deletedRequests = db.prepare(`
      DELETE FROM requests 
      WHERE status = 'completed' AND created_at < ?
    `).run(cutoffDate);

    console.log(`清理完成：删除了 ${deletedRequests.changes} 条30天前的已完成请求记录`);
  } catch (error) {
    console.error('定时清理任务失败:', error);
  }
};

module.exports = { cleanupOldData };
