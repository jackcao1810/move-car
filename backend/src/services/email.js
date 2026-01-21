const nodemailer = require('nodemailer');
require('dotenv').config();

const createTransporter = (smtpConfig) => {
  if (!smtpConfig || !smtpConfig.smtp_host || !smtpConfig.smtp_user || !smtpConfig.smtp_pass) {
    console.log('全局SMTP未配置完整，无法发送邮件');
    return null;
  }

  const port = smtpConfig.smtp_port ? parseInt(String(smtpConfig.smtp_port).replace(/\.0$/, ''), 10) : 587;
  
  console.log('创建邮件传输器:', {
    host: smtpConfig.smtp_host,
    port: port,
    secure: smtpConfig.smtp_secure === 1 || smtpConfig.smtp_secure === "1" || smtpConfig.smtp_secure === true,
    user: smtpConfig.smtp_user
  });

  return nodemailer.createTransport({
    host: smtpConfig.smtp_host,
    port: port,
    secure: smtpConfig.smtp_secure === 1 || smtpConfig.smtp_secure === "1" || smtpConfig.smtp_secure === true,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    auth: {
      user: smtpConfig.smtp_user,
      pass: smtpConfig.smtp_pass
    }
  });
};

const sendEmailNotification = async (ownerData, requestData, globalConfig) => {
  try {
    console.log('开始发送邮件通知');
    
    if (!ownerData || !ownerData.email) {
      console.log('车主邮箱不存在，跳过邮件通知');
      return { success: false, error: '车主邮箱不存在' };
    }

    if (!globalConfig.smtp_host || !globalConfig.smtp_user || !globalConfig.smtp_pass) {
      console.log('全局SMTP未配置完整，跳过邮件通知');
      return { success: false, error: 'SMTP配置不完整' };
    }

    const transporter = createTransporter(globalConfig);
    
    if (!transporter) {
      console.log('无法创建邮件传输器');
      return { success: false, error: '无法创建邮件传输器' };
    }

    const domain = process.env.DOMAIN || 'http://localhost:3000';
    const requestLink = `${domain}/owner/requests/${requestData.request_id}`;

    const mailOptions = {
      from: globalConfig.smtp_user,
      to: ownerData.email,
      subject: '【挪车通知】需要您挪车',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333;">挪车通知</h2>
          <p>尊敬的 <strong>${ownerData.name}</strong>，您好！</p>
          
          <p>有挪车用户需要您挪车，详细信息如下：</p>
          
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>绑定二维码：</strong>${requestData.qrcode_name}</p>
            <p><strong>联系电话：</strong>${requestData.mover_phone || '未提供'}</p>
            <p><strong>请求时间：</strong>${new Date(requestData.created_at).toLocaleString('zh-CN')}</p>
            <p><strong>留言：</strong>${requestData.message}</p>
          </div>
          
          <p>您可以点击以下按钮回复消息：</p>
          <a href="${requestLink}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">查看并回复</a>
          
          <p style="font-size: 12px; color: #666; margin-top: 30px;">
            请及时查看留言并回复。<br>
            此邮件由智能挪车通知系统自动发送，请勿直接回复。
          </p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('邮件发送成功:', info.messageId);
    return { success: true, messageId: info.messageId };

    /*
    const sendPromise = transporter.sendMail(mailOptions);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('邮件发送超时 (15s)')), 15000)
    );

    const info = await Promise.race([sendPromise, timeoutPromise]);
    
    console.log('邮件发送成功:', info.messageId);
    return { success: true, messageId: info.messageId };
    */
  } catch (error) {
    console.error('邮件发送失败:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = { 
  sendEmailNotification
};
