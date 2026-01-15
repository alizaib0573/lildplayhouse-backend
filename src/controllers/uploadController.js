const { AppError, catchAsync } = require('../utils/helpers');
const { 
  uploadVideo, 
  uploadImage, 
  deleteVideo, 
  deleteImage,
  generateSignedUrl,
  createVideoTransformations
} = require('../services/cloudinary');

const uploadVideoFile = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No video file uploaded', 400));
  }

  // Convert buffer to base64 for Cloudinary upload
  const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

  const result = await uploadVideo(fileBase64, {
    public_id: `playhouse/video_${Date.now()}`,
    overwrite: true
  });

  res.status(200).json({
    status: 'success',
    data: {
      videoUrl: result.url,
      publicId: result.publicId,
      duration: result.duration,
      format: result.format,
      size: result.size,
      streamingUrl: result.streamingUrl
    }
  });
});

const uploadImageFile = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No image file uploaded', 400));
  }

  // Convert buffer to base64 for Cloudinary upload
  const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

  const result = await uploadImage(fileBase64, {
    public_id: `playhouse/image_${Date.now()}`,
    overwrite: true
  });

  res.status(200).json({
    status: 'success',
    data: {
      imageUrl: result.url,
      publicId: result.publicId,
      format: result.format,
      size: result.size,
      width: result.width,
      height: result.height
    }
  });
});

const deleteVideoFile = catchAsync(async (req, res, next) => {
  const { publicId } = req.params;

  if (!publicId) {
    return next(new AppError('Public ID is required', 400));
  }

  const result = await deleteVideo(publicId);

  res.status(200).json({
    status: 'success',
    data: {
      result
    }
  });
});

const deleteImageFile = catchAsync(async (req, res, next) => {
  const { publicId } = req.params;

  if (!publicId) {
    return next(new AppError('Public ID is required', 400));
  }

  const result = await deleteImage(publicId);

  res.status(200).json({
    status: 'success',
    data: {
      result
    }
  });
});

const getVideoStreamUrl = catchAsync(async (req, res, next) => {
  const { publicId } = req.params;
  const { quality } = req.query;

  if (!publicId) {
    return next(new AppError('Public ID is required', 400));
  }

  const transformations = createVideoTransformations(publicId);
  
  let streamUrl;
  if (quality && quality !== 'auto') {
    const selectedQuality = transformations.find(t => t.quality === quality);
    streamUrl = selectedQuality ? selectedQuality.url : transformations[0].url;
  } else {
    streamUrl = transformations[0].url;
  }

  res.status(200).json({
    status: 'success',
    data: {
      streamUrl,
      availableQualities: transformations.map(t => ({
        quality: t.quality,
        format: t.format,
        url: t.url
      }))
    }
  });
});

module.exports = {
  uploadVideoFile,
  uploadImageFile,
  deleteVideoFile,
  deleteImageFile,
  getVideoStreamUrl
};