const axios = require('axios');

const getGlobalConfig = () => {
  try {
    const db = require('../models/database');
    const configs = db.prepare('SELECT config_type, config_value FROM global_configs').all();
    const configMap = {};
    configs.forEach(config => {
      if (config.config_type === 'smtp_secure' || config.config_type === 'api_enabled') {
        configMap[config.config_type] = config.config_value === '1' || config.config_value === 'true';
      } else if (config.config_type === 'api_headers') {
        configMap[config.config_type] = config.config_value || '{}';
      } else {
        configMap[config.config_type] = config.config_value || '';
      }
    });
    return configMap;
  } catch (error) {
    console.error('获取全局配置失败:', error);
    return {};
  }
};

const sendApiNotification = async (requestData, globalConfig) => {
  try {
    if (!globalConfig.api_enabled || globalConfig.api_enabled !== '1') {
      console.log('全局API通知未启用');
      return { success: false, error: 'API通知未启用' };
    }

    if (!globalConfig.api_webhook_url) {
      console.log('全局API webhook URL未配置');
      return { success: false, error: 'Webhook URL未配置' };
    }

    const headers = {
      'Content-Type': 'application/json'
    };

    if (globalConfig.api_headers) {
      try {
        const customHeaders = JSON.parse(globalConfig.api_headers);
        Object.assign(headers, customHeaders);
      } catch (e) {
        console.error('解析headers失败:', e);
      }
    }

    if (globalConfig.api_key) {
      headers['Authorization'] = globalConfig.api_key;
      headers['X-API-Key'] = globalConfig.api_key;
    }

    const requestLink = `${process.env.DOMAIN}/owner/requests/${requestData.request_id}`;

    const payload = {
      request_id: requestData.request_id,
      qrcode_name: requestData.qrcode_name,
      mover_phone: requestData.mover_phone || null,
      message: requestData.message,
      link: requestLink,
      timestamp: new Date().toISOString()
    };

    const response = await axios.post(globalConfig.api_webhook_url, payload, { headers, timeout: 10000 });

    console.log('API通知发送成功:', response.status);
    return { success: true, status: response.status };
  } catch (error) {
    console.error('API通知发送失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return { success: false, error: error.message };
  }
};

const sendNotifications = async (ownerId, ownerData, requestData) => {
  const globalConfig = getGlobalConfig();
  
  const results = {
    email: false,
    api: false,
    emailError: '',
    apiError: ''
  };
  
  const emailPromise = require('./email').sendEmailNotification(ownerData, requestData, globalConfig);
  const apiPromise = sendApiNotification(requestData, globalConfig);
  
  try {
    const emailResult = await emailPromise;
    results.email = emailResult.success;
    results.emailError = emailResult.error || '';
  } catch (error) {
    console.error('邮件通知异常:', error);
    results.emailError = error.message;
  }
  
  try {
    const apiResult = await apiPromise;
    results.api = apiResult.success;
    results.apiError = apiResult.error || '';
  } catch (error) {
    console.error('API通知异常:', error);
    results.apiError = error.message;
  }
  
  return results;
};

module.exports = { sendApiNotification, sendNotifications };
