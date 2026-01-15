const express = require('express');
const {
  uploadVideoFile,
  uploadImageFile,
  deleteVideoFile,
  deleteImageFile,
  getVideoStreamUrl
} = require('../controllers/uploadController');
const { protect, protectAdmin } = require('../middleware/auth');
const { 
  uploadSingleVideo, 
  uploadSingleImage,
  handleMulterError 
} = require('../middleware/upload');

const router = express.Router();

// Upload routes (protected)
router.post('/video', protect, handleMulterError, uploadSingleVideo, uploadVideoFile);
router.post('/image', protect, handleMulterError, uploadSingleImage, uploadImageFile);

// Admin upload routes
router.post('/admin/video', protectAdmin, handleMulterError, uploadSingleVideo, uploadVideoFile);
router.post('/admin/image', protectAdmin, handleMulterError, uploadSingleImage, uploadImageFile);

// Delete routes (admin only)
router.delete('/video/:publicId', protectAdmin, deleteVideoFile);
router.delete('/image/:publicId', protectAdmin, deleteImageFile);

// Streaming URL generation (protected)
router.get('/video/:publicId/stream', protect, getVideoStreamUrl);

module.exports = router;