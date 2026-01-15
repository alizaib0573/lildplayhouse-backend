const { User, Admin } = require('../models');
const { verifyToken } = require('../utils/auth');
const { AppError, catchAsync } = require('../utils/helpers');
const logger = require('../utils/logger');

const protect = catchAsync(async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  const decoded = await verifyToken(token, process.env.JWT_ACCESS_SECRET);
  
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  if (!currentUser.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 401));
  }

  req.user = currentUser;
  next();
});

const protectAdmin = catchAsync(async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.adminJwt) {
    token = req.cookies.adminJwt;
  }

  if (!token) {
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  const decoded = await verifyToken(token, process.env.ADMIN_JWT_SECRET);
  
  const currentAdmin = await Admin.findById(decoded.id);
  if (!currentAdmin) {
    return next(new AppError('The admin belonging to this token no longer exists.', 401));
  }

  if (!currentAdmin.isActive) {
    return next(new AppError('Your admin account has been deactivated.', 401));
  }

  if (currentAdmin.isLocked) {
    return next(new AppError('Your admin account is locked. Please try again later.', 401));
  }

  req.admin = currentAdmin;
  next();
});

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};

const restrictToPermissions = (...permissions) => {
  return (req, res, next) => {
    if (!req.admin) {
      return next(new AppError('Admin access required', 403));
    }

    const hasPermission = permissions.some(permission => 
      req.admin.permissions.includes(permission)
    );

    if (!hasPermission) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    next();
  };
};

const requireSubscription = catchAsync(async (req, res, next) => {
  const user = req.user;
  
  if (!user.subscription) {
    return next(new AppError('Active subscription required to access this content', 402));
  }

  const subscription = await user.subscription.populate('pricingPlan');
  
  if (!subscription.isValid()) {
    return next(new AppError('Your subscription is not active. Please renew to access this content.', 402));
  }

  req.subscription = subscription;
  next();
});

const refreshToken = catchAsync(async (req, res, next) => {
  let refreshToken;
  
  if (req.cookies.refreshToken) {
    refreshToken = req.cookies.refreshToken;
  } else if (req.body.refreshToken) {
    refreshToken = req.body.refreshToken;
  }

  if (!refreshToken) {
    return next(new AppError('Refresh token is required', 401));
  }

  const decoded = await verifyToken(refreshToken, process.env.JWT_REFRESH_SECRET);
  
  const currentUser = await User.findById(decoded.id);
  if (!currentUser || !currentUser.isActive) {
    return next(new AppError('Invalid refresh token', 401));
  }

  const { createAccessToken } = require('../utils/auth');
  const newAccessToken = createAccessToken(currentUser._id);

  res.status(200).json({
    status: 'success',
    token: newAccessToken,
    data: {
      user: currentUser.getPublicProfile()
    }
  });
});

module.exports = {
  protect,
  protectAdmin,
  restrictTo,
  restrictToPermissions,
  requireSubscription,
  refreshToken
};