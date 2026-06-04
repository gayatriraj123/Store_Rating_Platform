const nodemailer = require('nodemailer');

const getTransporter = () => {
  const port = Number(process.env.EMAIL_PORT || 587);

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const isEmailConfigured = () => (
  Boolean(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS)
);

const sendResetPasswordEmail = async ({ to, name, resetUrl }) => {
  if (!isEmailConfigured()) {
    throw new Error('Email service is not configured');
  }

  const appName = 'Store Rating Platform';
  const transporter = getTransporter();

  await transporter.sendMail({
    from: `"${appName}" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Reset your Store Rating password',
    html: `
      <div style="font-family: Arial, sans-serif; background: #f4f7fb; padding: 32px;">
        <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #dbe3ef;">
          <div style="background: #0f172a; color: #ffffff; padding: 24px 28px;">
            <h1 style="margin: 0; font-size: 22px;">Password reset request</h1>
          </div>
          <div style="padding: 28px; color: #1f2937; line-height: 1.6;">
            <p style="margin-top: 0;">Hello ${name || 'there'},</p>
            <p>We received a request to reset your ${appName} password. Use the secure button below within the next 15 minutes.</p>
            <p style="text-align: center; margin: 32px 0;">
              <a href="${resetUrl}" style="display: inline-block; background: #0284c7; color: #ffffff; padding: 12px 22px; border-radius: 6px; text-decoration: none; font-weight: 700;">Reset Password</a>
            </p>
            <p>If the button does not work, open this link:</p>
            <p style="word-break: break-all; color: #0369a1;">${resetUrl}</p>
            <p>If you did not request this change, you can safely ignore this email.</p>
            <p style="margin-bottom: 0;">Thanks,<br />${appName}</p>
          </div>
        </div>
      </div>
    `,
    text: `Reset your ${appName} password using this link within 15 minutes: ${resetUrl}`,
  });
};

module.exports = {
  isEmailConfigured,
  sendResetPasswordEmail,
};
