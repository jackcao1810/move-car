const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const loginValidation = [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空'),
  validate
];

const createRequestValidation = [
  body('mover_phone').optional({ checkFalsy: true }).isMobilePhone('zh-CN').withMessage('手机号格式不正确'),
  body('message').notEmpty().trim().withMessage('留言不能为空'),
  validate
];

const createOwnerValidation = [
  body('username').isLength({ min: 3, max: 50 }).withMessage('用户名长度3-50'),
  body('password').isLength({ min: 6 }).withMessage('密码至少6位'),
  body('name').notEmpty().withMessage('姓名不能为空'),
  body('email').isEmail().withMessage('邮箱格式不正确').optional(),
  body('phone').isMobilePhone('zh-CN').withMessage('手机号格式不正确').optional(),
  validate
];

const createQrcodeValidation = [
  body('name').notEmpty().withMessage('二维码名称不能为空'),
  body('expiry_date').optional({ checkFalsy: true }).isISO8601().withMessage('有效期格式不正确'),
  validate
];

const updateQrcodeValidation = [
  body('name').optional().notEmpty().withMessage('二维码名称不能为空'),
  body('status').optional().isBoolean().withMessage('状态必须为布尔值'),
  body('expiry_date').optional({ checkFalsy: true }).isISO8601().withMessage('有效期格式不正确'),
  validate
];

const sendMessageValidation = [
  body('content').notEmpty().trim().withMessage('消息内容不能为空'),
  validate
];

const updateApiConfigValidation = [
  body('webhook_url').optional().isURL().withMessage('Webhook URL格式不正确'),
  body('api_key').optional().isLength({ min: 1 }).withMessage('API Key不能为空'),
  body('headers').optional().isObject().withMessage('Headers必须是对象'),
  body('enabled').optional().isBoolean().withMessage('Enabled必须为布尔值'),
  validate
];

const updateSmtpConfigValidation = [
  body('smtp_host').optional().isLength({ min: 1 }).withMessage('SMTP主机不能为空'),
  body('smtp_port').optional().isInt({ min: 1, max: 65535 }).withMessage('SMTP端口必须是1-65535之间的整数'),
  body('smtp_user').optional().isLength({ min: 1 }).withMessage('SMTP用户名不能为空'),
  body('smtp_pass').optional().isLength({ min: 1 }).withMessage('SMTP密码不能为空'),
  body('smtp_secure').optional().isBoolean().withMessage('SMTP Secure必须为布尔值'),
  validate
];

module.exports = {
  loginValidation,
  createRequestValidation,
  createOwnerValidation,
  createQrcodeValidation,
  updateQrcodeValidation,
  sendMessageValidation,
  updateApiConfigValidation,
  updateSmtpConfigValidation
};
