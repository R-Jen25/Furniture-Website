const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const {
  generateAccessToken,
  sendTokenToClient,
  verifyRefreshToken,
} = require('../utils/jwt');
const { sendEmail } = require('../utils/email');
const { asyncHandler } = require('../middleware/errorHandler');

const publicUser = (user) => {
  const safeUser = Object.fromEntries(
    Object.entries(user).filter(([key]) => !['password', 'resetPasswordToken', 'resetPasswordExpires'].includes(key))
  );
  return apiRecord(safeUser);
};

exports.signup = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase(), password: passwordHash, phone },
  });
  sendTokenToClient(user, 201, res);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const cookieExpiry = rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : 7 * 24 * 60 * 60 * 1000;
  res.cookie('accessToken', generateAccessToken(user.id), {
    httpOnly: true,
    expires: new Date(Date.now() + cookieExpiry),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  const { generateRefreshToken } = require('../utils/jwt');
  res.cookie('refreshToken', generateRefreshToken(user.id), {
    httpOnly: true,
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  res.json({ success: true, user: publicUser(user) });
});

exports.logout = asyncHandler(async (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ success: true, message: 'Logged out successfully' });
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, user: publicUser(user) });
});

exports.refreshToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ success: false, message: 'No refresh token available' });
  }
  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({ where: { id: decoded.id }, select: { id: true } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }
    const accessToken = generateAccessToken(user.id);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    res.json({ success: true });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { ...(name !== undefined && { name }), ...(phone !== undefined && { phone }), ...(avatar !== undefined && { avatar }) },
  });
  res.json({ success: true, user: publicUser(user) });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(newPassword, 12) },
  });
  res.json({ success: true, message: 'Password changed successfully' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found with this email' });
  }

  const resetToken = crypto.randomBytes(20).toString('hex');
  const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordToken,
      resetPasswordExpires: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  if (process.env.NODE_ENV === 'development') console.log('Reset URL:', resetUrl);
  const message = `<h1>Password Reset</h1><p>Click to reset your password:</p><a href="${resetUrl}">${resetUrl}</a><p>This link expires in 10 minutes.</p>`;
  try {
    await sendEmail(user.email, 'Password Reset', message);
  } catch (error) {
    await prisma.user.update({
      where: { id: user.id },
      data: { resetPasswordToken: null, resetPasswordExpires: null },
    });
    throw error;
  }
  res.json({ success: true, message: 'Reset link sent to your email' });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await prisma.user.findFirst({
    where: { resetPasswordToken, resetPasswordExpires: { gt: new Date() } },
  });
  if (!user) {
    return res.status(400).json({ success: false, message: 'Token is invalid or has expired' });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await bcrypt.hash(req.body.password, 12),
      resetPasswordToken: null,
      resetPasswordExpires: null,
    },
  });
  res.json({ success: true, message: 'Password reset successful' });
});
