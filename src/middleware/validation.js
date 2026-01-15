const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/helpers');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    return next(new AppError(errorMessages.join(', '), 400));
  }
  next();
};

const validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  handleValidationErrors
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

const validateAdminRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  body('role')
    .optional()
    .isIn(['super_admin', 'admin', 'moderator'])
    .withMessage('Invalid role'),
  handleValidationErrors
];

const validateAdminLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

const validateVideo = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be between 1 and 2000 characters'),
  body('videoUrl')
    .isURL()
    .withMessage('Please provide a valid video URL'),
  body('thumbnailUrl')
    .isURL()
    .withMessage('Please provide a valid thumbnail URL'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer'),
  body('category')
    .optional()
    .isIn(['episode', 'behind_the_scenes', 'interview', 'trailer', 'highlight', 'other'])
    .withMessage('Invalid category'),
  body('quality')
    .optional()
    .isIn(['720p', '1080p', '4K'])
    .withMessage('Invalid quality'),
  handleValidationErrors
];

const validateSeries = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be between 1 and 2000 characters'),
  body('thumbnailUrl')
    .isURL()
    .withMessage('Please provide a valid thumbnail URL'),
  body('status')
    .optional()
    .isIn(['ongoing', 'completed', 'hiatus'])
    .withMessage('Invalid status'),
  handleValidationErrors
];

const validatePricingPlan = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Plan name must be between 1 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Description must be between 1 and 500 characters'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('billingInterval')
    .isIn(['month', 'year'])
    .withMessage('Billing interval must be month or year'),
  body('stripePriceId')
    .notEmpty()
    .withMessage('Stripe price ID is required'),
  body('stripeProductId')
    .notEmpty()
    .withMessage('Stripe product ID is required'),
  handleValidationErrors
];

const validateReminder = [
  body('video')
    .isMongoId()
    .withMessage('Valid video ID is required'),
  body('reminderTime')
    .isISO8601()
    .withMessage('Please provide a valid reminder time'),
  body('type')
    .optional()
    .isIn(['video_release', 'episode_release', 'series_update', 'custom'])
    .withMessage('Invalid reminder type'),
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateAdminRegister,
  validateAdminLogin,
  validateVideo,
  validateSeries,
  validatePricingPlan,
  validateReminder,
  handleValidationErrors
};