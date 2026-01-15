const jwt = require('jsonwebtoken');
const { promisify } = require('util');

const signToken = (id, secret, expiresIn) => {
  return jwt.sign({ id }, secret, { expiresIn });
};

const createSendToken = (user, statusCode, res, message = 'Success') => {
  const token = signToken(user._id, process.env.JWT_ACCESS_SECRET, process.env.JWT_ACCESS_EXPIRE);
  const refreshToken = signToken(user._id, process.env.JWT_REFRESH_SECRET, process.env.JWT_REFRESH_EXPIRE);

  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

  res.cookie('jwt', token, cookieOptions);
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, httpOnly: true });

  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    message,
    token,
    refreshToken,
    data: {
      user
    }
  });
};

const verifyToken = async (token, secret) => {
  return await promisify(jwt.verify)(token, secret);
};

const createAccessToken = (userId) => {
  return signToken(userId, process.env.JWT_ACCESS_SECRET, process.env.JWT_ACCESS_EXPIRE);
};

const createRefreshToken = (userId) => {
  return signToken(userId, process.env.JWT_REFRESH_SECRET, process.env.JWT_REFRESH_EXPIRE);
};

module.exports = {
  signToken,
  createSendToken,
  verifyToken,
  createAccessToken,
  createRefreshToken
};