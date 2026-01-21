const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth');
const requestController = require('../controllers/request');
const qrcodeController = require('../controllers/qrcode');
const ownerController = require('../controllers/owner');
const adminController = require('../controllers/admin');

const { auth, adminAuth } = require('../middlewares/auth');
const {
  loginValidation,
  createRequestValidation,
  createOwnerValidation,
  createQrcodeValidation,
  updateQrcodeValidation,
  sendMessageValidation,
  updateApiConfigValidation
} = require('../utils/validators');

const { sendNotifications } = require('../services/api');

router.post('/api/auth/login', loginValidation, authController.login);
router.get('/api/auth/me', auth, authController.getMe);
router.post('/api/auth/change-password', auth, authController.changePassword);

router.get('/api/qrcodes/:code_id/public', qrcodeController.getQrcodeByCodeId);

router.post('/api/requests', createRequestValidation, async (req, res) => {
  const originalSend = res.send;
  res.send = function(data) {
    const result = typeof data === 'string' ? JSON.parse(data) : data;
    
    if (res.statusCode === 201 && result.request_id) {
      const { code_id } = req.body;
      const request = require('../models/database').prepare(`
        SELECT r.*, q.code_id, q.name as qrcode_name, o.*
        FROM requests r
        LEFT JOIN qrcodes q ON r.qrcode_id = q.id
        LEFT JOIN owners o ON q.owner_id = o.id
        WHERE r.request_id = ?
      `).get(result.request_id);

      if (request) {
        sendNotifications(request.owner_id, request, request).catch(err => {
          console.error('通知发送失败:', err);
        });
      }
    }
    
    originalSend.call(this, data);
  };

  requestController.createRequest(req, res);
});

router.get('/api/requests/:request_id', requestController.getRequest);
router.post('/api/requests/:request_id/messages', sendMessageValidation, requestController.sendMessage);

router.get('/api/owner/qrcodes', auth, qrcodeController.getQrcodes);
router.get('/api/owner/qrcodes/:id', auth, qrcodeController.getQrcode);
router.post('/api/owner/qrcodes', auth, createQrcodeValidation, qrcodeController.createQrcode);
router.put('/api/owner/qrcodes/:id', auth, updateQrcodeValidation, qrcodeController.updateQrcode);
router.delete('/api/owner/qrcodes/:id', auth, qrcodeController.deleteQrcode);
router.get('/api/owner/qrcodes/:id/qrcode-image', auth, qrcodeController.generateQrcodeImage);

router.get('/api/owner/requests', auth, requestController.getRequestsByOwner);
router.get('/api/owner/requests/:request_id', auth, requestController.getRequestDetail);
router.put('/api/owner/requests/:request_id/status', auth, requestController.updateRequestStatus);
router.post('/api/owner/requests/:request_id/messages', auth, sendMessageValidation, requestController.sendMessage);

router.get('/api/owner/dashboard', auth, ownerController.getDashboardStats);

router.get('/api/owner/config', auth, ownerController.getApiConfig);
router.put('/api/owner/config', auth, updateApiConfigValidation, ownerController.updateApiConfig);
router.post('/api/owner/config/test', auth, ownerController.testNotification);

router.get('/api/admin/config', adminAuth, adminController.getGlobalConfig);
router.put('/api/admin/config', adminAuth, adminController.updateGlobalConfig);
router.post('/api/admin/config/test', adminAuth, adminController.testNotification);

router.post('/api/admin/owners', adminAuth, createOwnerValidation, ownerController.createOwner);
router.get('/api/admin/owners', adminAuth, ownerController.getOwners);
router.get('/api/admin/owners/:id', adminAuth, ownerController.getOwner);
router.put('/api/admin/owners/:id', adminAuth, ownerController.updateOwner);
router.delete('/api/admin/owners/:id', adminAuth, ownerController.deleteOwner);

module.exports = (app) => {
  app.use(router);
};
