const express = require('express');
const {
  getVideos,
  getVideo,
  streamVideo,
  updateWatchProgress,
  getWatchHistory,
  getContinueWatching,
  getSeries,
  getSeriesById,
  getFeaturedContent
} = require('../controllers/videoController');
const { protect, requireSubscription } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/featured', getFeaturedContent);
router.get('/series', getSeries);
router.get('/series/:id', getSeriesById);
router.get('/', getVideos);
router.get('/:id', getVideo);

// Protected routes
router.use(protect);

router.get('/history/my', getWatchHistory);
router.get('/continue-watching', getContinueWatching);
router.patch('/:videoId/watch-progress', updateWatchProgress);
router.get('/:id/stream', requireSubscription, streamVideo);

module.exports = router;