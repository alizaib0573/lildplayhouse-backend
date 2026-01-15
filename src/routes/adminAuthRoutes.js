const express = require('express');
const {
  adminRegister,
  adminLogin,
  adminLogout,
  adminForgotPassword,
  adminResetPassword,
  getAdminMe,
  updateAdminMe
} = require('../controllers/adminAuthController');
const { protectAdmin } = require('../middleware/auth');
const {
  validateAdminRegister,
  validateAdminLogin
} = require('../middleware/validation');

const router = express.Router();

// Public routes
router.post('/register', validateAdminRegister, adminRegister);
router.post('/login', validateAdminLogin, adminLogin);
router.post('/forgot-password', adminForgotPassword);
router.patch('/reset-password/:token', adminResetPassword);

// Protected routes
router.use(protectAdmin);

router.get('/me', getAdminMe);
router.patch('/update-me', updateAdminMe);
router.post('/logout', adminLogout);

module.exports = router;