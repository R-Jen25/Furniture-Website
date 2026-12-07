const jwt = require('jsonwebtoken');

// Generate access token
exports.generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

// Generate refresh token
exports.generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
};

// Send token to client
exports.sendTokenToClient = (user, statusCode, res) => {
  const userId = user.id || user._id;
  const accessToken = exports.generateAccessToken(userId);
  const refreshToken = exports.generateRefreshToken(userId);

  // Set access token cookie (httpOnly)
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRES || 1) * 24 * 60 * 60 * 1000
    ),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  // Set refresh token cookie (httpOnly)
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    expires: new Date(
      Date.now() + (process.env.JWT_REFRESH_EXPIRES || 7) * 24 * 60 * 60 * 1000
    ),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  const userData = {
    id: userId,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  res.status(statusCode).json({
    success: true,
    user: userData,
  });
};

// Verify refresh token
exports.verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

module.exports = exports;