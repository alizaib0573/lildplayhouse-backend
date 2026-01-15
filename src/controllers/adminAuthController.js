const { Admin } = require('../models');
const { createSendToken } = require('../utils/auth');
const { AppError, catchAsync, createResetToken, hashToken } = require('../utils/helpers');
const logger = require('../utils/logger');

const adminRegister = catchAsync(async (req, res, next) => {
  const { email, password, firstName, lastName, role = 'admin', permissions = [] } = req.body;

  const existingAdmin = await Admin.findOne({ email });
  if (existingAdmin) {
    return next(new AppError('An admin with this email already exists', 400));
  }

  const newAdmin = await Admin.create({
    email,
    password,
    firstName,
    lastName,
    role,
    permissions
  });

  createSendToken(newAdmin, 201, res, 'Admin registered successfully');
});

const adminLogin = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin) {
    return next(new AppError('Incorrect email or password', 401));
  }

  if (admin.isLocked) {
    return next(new AppError('Account is temporarily locked due to too many failed attempts. Try again later.', 423));
  }

  if (!(await admin.comparePassword(password))) {
    await admin.incLoginAttempts();
    return next(new AppError('Incorrect email or password', 401));
  }

  if (admin.loginAttempts > 0) {
    await admin.resetLoginAttempts();
  }

  if (!admin.isActive) {
    return next(new AppError('Your admin account has been deactivated.', 401));
  }

  admin.lastLogin = new Date();
  await admin.save({ validateBeforeSave: false });

  const token = require('../utils/auth').signToken(admin._id, process.env.ADMIN_JWT_SECRET, process.env.JWT_ACCESS_EXPIRE);
  const refreshToken = require('../utils/auth').signToken(admin._id, process.env.ADMIN_JWT_SECRET, process.env.JWT_REFRESH_EXPIRE);

  const cookieOptions = {
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

  res.cookie('adminJwt', token, cookieOptions);
  res.cookie('adminRefreshToken', refreshToken, { ...cookieOptions, httpOnly: true });

  admin.password = undefined;

  res.status(200).json({
    status: 'success',
    message: 'Admin login successful',
    token,
    refreshToken,
    data: {
      admin: admin.getPublicProfile()
    }
  });
});

const adminLogout = (req, res) => {
  res.cookie('adminJwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  res.cookie('adminRefreshToken', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  res.status(200).json({ status: 'success', message: 'Admin logged out successfully' });
};

const adminForgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  const admin = await Admin.findOne({ email });
  if (!admin) {
    return next(new AppError('There is no admin with that email address', 404));
  }

  const resetToken = createResetToken();
  admin.passwordResetToken = hashToken(resetToken);
  admin.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

  await admin.save({ validateBeforeSave: false });

  try {
    logger.info(`Admin password reset token for ${email}: ${resetToken}`);
    
    res.status(200).json({
      status: 'success',
      message: 'Token sent to email!',
      ...(process.env.NODE_ENV === 'development' && { resetToken })
    });
  } catch (err) {
    admin.passwordResetToken = undefined;
    admin.passwordResetExpires = undefined;
    await admin.save({ validateBeforeSave: false });

    return next(new AppError('There was an error sending email. Try again later!', 500));
  }
});

const adminResetPassword = catchAsync(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = hashToken(token);

  const admin = await Admin.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!admin) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  admin.password = password;
  admin.passwordResetToken = undefined;
  admin.passwordResetExpires = undefined;
  await admin.save();

  createSendToken(admin, 200, res, 'Admin password reset successful');
});

const getAdminMe = catchAsync(async (req, res, next) => {
  const admin = await Admin.findById(req.admin.id);

  res.status(200).json({
    status: 'success',
    data: {
      admin: admin.getPublicProfile()
    }
  });
});

const updateAdminMe = catchAsync(async (req, res, next) => {
  const { firstName, lastName } = req.body;
  const filterBody = { firstName, lastName };

  const updatedAdmin = await Admin.findByIdAndUpdate(req.admin.id, filterBody, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    status: 'success',
    data: {
      admin: updatedAdmin.getPublicProfile()
    }
  });
});

module.exports = {
  adminRegister,
  adminLogin,
  adminLogout,
  adminForgotPassword,
  adminResetPassword,
  getAdminMe,
  updateAdminMe
};