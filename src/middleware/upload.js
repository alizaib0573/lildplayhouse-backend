const multer = require('multer');
const { AppError } = require('../utils/helpers');

// Storage configuration (using memory storage for now, files will be uploaded to Cloudinary)
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedVideoTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo'];
  
  if (req.route.path.includes('/video')) {
    // Video upload endpoint
    if (allowedVideoTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Invalid file type. Only MP4, MPEG, MOV, and AVI files are allowed for videos.', 400), false);
    }
  } else {
    // Image upload endpoint
    if (allowedImageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Invalid file type. Only JPEG, PNG, and WebP files are allowed for images.', 400), false);
    }
  }
};

// Multer configuration for video uploads
const uploadVideo = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit for videos
  },
  fileFilter
});

// Multer configuration for image uploads
const uploadImage = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for images
  },
  fileFilter
});

// Single video upload middleware
const uploadSingleVideo = uploadVideo.single('video');

// Single image upload middleware
const uploadSingleImage = uploadImage.single('image');

// Multiple images upload middleware (for thumbnails, etc.)
const uploadMultipleImages = uploadImage.array('images', 5);

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File too large. Maximum size is 500MB for videos and 10MB for images.', 400));
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return next(new AppError('Too many files. Maximum 5 images allowed.', 400));
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return next(new AppError('Unexpected file field.', 400));
    }
  }
  next(err);
};

module.exports = {
  uploadSingleVideo,
  uploadSingleImage,
  uploadMultipleImages,
  handleMulterError
};