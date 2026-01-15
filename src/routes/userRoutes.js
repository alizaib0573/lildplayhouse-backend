const express = require('express');
const {
  // Reminders
  createReminder,
  getReminders,
  updateReminder,
  deleteReminder,

  // Watch History
  getWatchHistory,
  getContinueWatching,
  updateWatchProgress,
  markVideoAsCompleted,
  removeFromWatchHistory,

  // Account Management
  updateProfile,
  updatePassword,
  deleteAccount,
  getPreferences,
  updatePreferences
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { validateReminder } = require('../middleware/validation');

const router = express.Router();

router.use(protect);

// Reminders
router.post('/reminders', validateReminder, createReminder);
router.get('/reminders', getReminders);
router.patch('/reminders/:id', updateReminder);
router.delete('/reminders/:id', deleteReminder);

// Watch History
router.get('/watch-history', getWatchHistory);
router.get('/continue-watching', getContinueWatching);
router.patch('/videos/:videoId/watch-progress', updateWatchProgress);
router.patch('/videos/:videoId/complete', markVideoAsCompleted);
router.delete('/watch-history/:videoId', removeFromWatchHistory);

// Account Management
router.patch('/profile', updateProfile);
router.patch('/password', updatePassword);
router.delete('/account', deleteAccount);
router.get('/preferences', getPreferences);
router.patch('/preferences', updatePreferences);

module.exports = router;