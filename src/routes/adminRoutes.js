const express = require('express');
const {
  // Video Management
  getAllVideos,
  createVideo,
  getVideo,
  updateVideo,
  deleteVideo,
  publishVideo,
  unpublishVideo,
  
  // Series Management
  getAllSeries,
  createSeries,
  getSeries,
  updateSeries,
  deleteSeries,
  addSeason,
  
  // User Management
  getAllUsers,
  getUser,
  updateUserStatus,
  
  // Analytics
  getDashboardStats
} = require('../controllers/adminController');
const { protectAdmin, restrictToPermissions } = require('../middleware/auth');
const {
  validateVideo,
  validateSeries
} = require('../middleware/validation');

const router = express.Router();

router.use(protectAdmin);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Video Management
router.get('/videos', restrictToPermissions('video_management'), getAllVideos);
router.post('/videos', restrictToPermissions('video_management'), validateVideo, createVideo);
router.get('/videos/:id', restrictToPermissions('video_management'), getVideo);
router.patch('/videos/:id', restrictToPermissions('video_management'), updateVideo);
router.delete('/videos/:id', restrictToPermissions('video_management'), deleteVideo);
router.patch('/videos/:id/publish', restrictToPermissions('video_management'), publishVideo);
router.patch('/videos/:id/unpublish', restrictToPermissions('video_management'), unpublishVideo);

// Series Management
router.get('/series', restrictToPermissions('series_management'), getAllSeries);
router.post('/series', restrictToPermissions('series_management'), validateSeries, createSeries);
router.get('/series/:id', restrictToPermissions('series_management'), getSeries);
router.patch('/series/:id', restrictToPermissions('series_management'), updateSeries);
router.delete('/series/:id', restrictToPermissions('series_management'), deleteSeries);
router.post('/series/:id/seasons', restrictToPermissions('series_management'), addSeason);

// User Management
router.get('/users', restrictToPermissions('user_management'), getAllUsers);
router.get('/users/:id', restrictToPermissions('user_management'), getUser);
router.patch('/users/:id/status', restrictToPermissions('user_management'), updateUserStatus);

module.exports = router;