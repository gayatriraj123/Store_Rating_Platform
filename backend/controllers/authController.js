const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { isEmailConfigured, sendResetPasswordEmail } = require('../services/emailService');

const signToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
);

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);

    if (existingUsers.length > 0) {
      return errorResponse(res, 409, 'Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, null, role],
    );

    return successResponse(res, 201, 'Registration successful', {
      id: result.insertId,
      name,
      email,
      address: null,
      role,
    });
  } catch (error) {
    return errorResponse(res, 500, 'Registration failed');
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.execute(
      'SELECT id, name, email, password, role FROM users WHERE email = ?',
      [email],
    );

    if (users.length === 0) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    const token = signToken(user);

    return successResponse(res, 200, 'Login successful', {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return errorResponse(res, 500, 'Login failed');
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const [users] = await pool.execute('SELECT id, password FROM users WHERE id = ?', [req.user.id]);

    if (users.length === 0) {
      return errorResponse(res, 404, 'User not found');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, users[0].password);

    if (!isPasswordValid) {
      return errorResponse(res, 400, 'Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.execute(
      'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
      [hashedPassword, req.user.id],
    );

    return successResponse(res, 200, 'Password changed successfully');
  } catch (error) {
    return errorResponse(res, 500, 'Password change failed');
  }
};

const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!isEmailConfigured()) {
      return errorResponse(res, 503, 'Email service is not configured');
    }

    const [users] = await pool.execute('SELECT id, name, email FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return errorResponse(res, 404, 'No account found with this email address');
    }

    const user = users[0];
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(token);
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await pool.execute(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
      [tokenHash, expiry, user.id],
    );

    const resetBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetUrl = `${resetBaseUrl.replace(/\/$/, '')}/reset-password?token=${token}`;

    await sendResetPasswordEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    return successResponse(res, 200, 'Password reset link has been sent to your email');
  } catch (error) {
    return errorResponse(res, 500, 'Failed to send password reset email');
  }
};

const resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const token = req.body.token.trim();
    const tokenHash = hashResetToken(token);
    const [users] = await pool.execute(
      'SELECT id, reset_token_expiry FROM users WHERE reset_token = ?',
      [tokenHash],
    );

    if (users.length === 0) {
      return errorResponse(res, 400, 'Invalid or expired reset token');
    }

    const user = users[0];
    const expiryTime = user.reset_token_expiry ? new Date(user.reset_token_expiry).getTime() : 0;

    if (!expiryTime || expiryTime < Date.now()) {
      await pool.execute(
        'UPDATE users SET reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
        [user.id],
      );
      return errorResponse(res, 400, 'Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.execute(
      'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
      [hashedPassword, user.id],
    );

    return successResponse(res, 200, 'Password reset successfully');
  } catch (error) {
    return errorResponse(res, 500, 'Password reset failed');
  }
};

module.exports = {
  register,
  login,
  changePassword,
  forgotPassword,
  resetPassword,
};
