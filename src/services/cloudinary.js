// Dummy Cloudinary Service for Testing
const { AppError } = require('../utils/helpers');
const logger = require('../utils/logger');

// Dummy upload functions that return mock data
const uploadVideo = async (file, options = {}) => {
  logger.info(`Dummy video upload: ${file}`);
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const mockPublicId = `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    url: `https://res.cloudinary.com/dummy_cloud_name/video/upload/v${Date.now()}/playhouse/videos/${mockPublicId}.mp4`,
    publicId: `playhouse/videos/${mockPublicId}`,
    duration: Math.floor(Math.random() * 3600) + 300, // 5 minutes to 1 hour
    format: 'mp4',
    size: Math.floor(Math.random() * 100000000) + 1000000, // 1MB to 100MB
    streamingUrl: `https://res.cloudinary.com/dummy_cloud_name/video/upload/sp_auto/v${Date.now()}/playhouse/videos/${mockPublicId}.m3u8`
  };
};

const uploadImage = async (file, options = {}) => {
  logger.info(`Dummy image upload: ${file}`);
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const mockPublicId = `image_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    url: `https://res.cloudinary.com/dummy_cloud_name/image/upload/v${Date.now()}/playhouse/images/${mockPublicId}.jpg`,
    publicId: `playhouse/images/${mockPublicId}`,
    format: 'jpg',
    size: Math.floor(Math.random() * 500000) + 50000, // 50KB to 500KB
    width: 1920,
    height: 1080
  };
};

const deleteVideo = async (publicId) => {
  logger.info(`Dummy video deletion: ${publicId}`);
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return { result: 'ok' };
};

const deleteImage = async (publicId) => {
  logger.info(`Dummy image deletion: ${publicId}`);
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return { result: 'ok' };
};

const generateSignedUrl = async (publicId, options = {}) => {
  logger.info(`Dummy signed URL generation for: ${publicId}`);
  
  return `https://res.cloudinary.com/dummy_cloud_name/video/upload/authenticated/v${Date.now()}/${publicId}.mp4?signature=dummy_signature&expires=${Date.now() + 3600000}`;
};

const getVideoInfo = async (publicId) => {
  logger.info(`Dummy video info retrieval for: ${publicId}`);
  
  return {
    url: `https://res.cloudinary.com/dummy_cloud_name/video/upload/v${Date.now()}/${publicId}.mp4`,
    publicId: publicId,
    duration: Math.floor(Math.random() * 3600) + 300,
    format: 'mp4',
    size: Math.floor(Math.random() * 100000000) + 1000000,
    width: 1920,
    height: 1080,
    createdAt: new Date().toISOString()
  };
};

const createVideoTransformations = (publicId) => {
  const baseUrl = `https://res.cloudinary.com/dummy_cloud_name/video/upload/authenticated/v${Date.now()}/${publicId}`;
  
  return [
    {
      url: `${baseUrl}.m3u8?signature=dummy_1080p&expires=${Date.now() + 3600000}`,
      quality: '1080p',
      format: 'm3u8'
    },
    {
      url: `${baseUrl}_1080p.mp4?signature=dummy_1080p_mp4&expires=${Date.now() + 3600000}`,
      quality: '1080p',
      format: 'mp4'
    },
    {
      url: `${baseUrl}_720p.mp4?signature=dummy_720p&expires=${Date.now() + 3600000}`,
      quality: '720p',
      format: 'mp4'
    },
    {
      url: `${baseUrl}_480p.mp4?signature=dummy_480p&expires=${Date.now() + 3600000}`,
      quality: '480p',
      format: 'mp4'
    }
  ];
};

module.exports = {
  uploadVideo,
  uploadImage,
  deleteVideo,
  deleteImage,
  generateSignedUrl,
  getVideoInfo,
  createVideoTransformations
};