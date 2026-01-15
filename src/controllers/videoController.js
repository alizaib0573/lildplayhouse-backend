const { Video, Series, WatchHistory } = require('../models');
const { AppError, catchAsync } = require('../utils/helpers');
const { protect, requireSubscription } = require('../middleware/auth');

const getVideos = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const category = req.query.category;
  const search = req.query.search;
  const seriesId = req.query.series;

  let query = { isPublished: true, isActive: true };

  if (category) {
    query.category = category;
  }

  if (seriesId) {
    query.series = seriesId;
  }

  if (search) {
    query.$text = { $search: search };
  }

  const videos = await Video.find(query)
    .populate('series', 'title thumbnailUrl')
    .sort({ publishedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Video.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: videos.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: {
      videos
    }
  });
});

const getVideo = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const video = await Video.findById(id)
    .populate('series', 'title thumbnailUrl')
    .populate('addedBy', 'firstName lastName');

  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  if (!video.isPublished) {
    return next(new AppError('This video is not available', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      video
    }
  });
});

const streamVideo = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const video = await Video.findById(id);

  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  if (!video.isPublished) {
    return next(new AppError('This video is not available', 404));
  }

  // Increment view count
  video.viewCount += 1;
  await video.save({ validateBeforeSave: false });

  // Check if user is authenticated and has subscription
  if (req.user) {
    const user = await req.user.populate('subscription');
    if (!user.subscription || !user.subscription.isValid()) {
      return next(new AppError('Active subscription required to watch this video', 402));
    }

    // Update watch history
    let watchHistory = await WatchHistory.findOne({ 
      user: req.user.id, 
      video: id 
    });

    if (watchHistory) {
      await watchHistory.incrementWatchCount();
    } else {
      await WatchHistory.create({
        user: req.user.id,
        video: id,
        totalDuration: video.duration,
        quality: req.query.quality || 'auto',
        device: req.get('User-Agent')?.includes('Mobile') ? 'mobile' : 'web'
      });

      // Add to user's watch history
      req.user.watchHistory.push(watchHistory?._id);
      await req.user.save();
    }
  }

  // Generate signed URL for video (you would implement this with your cloud storage)
  // For now, redirect to the video URL
  res.status(200).json({
    status: 'success',
    data: {
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      duration: video.duration,
      quality: video.quality
    }
  });
});

const updateWatchProgress = catchAsync(async (req, res, next) => {
  const { videoId } = req.params;
  const { watchedDuration, currentTime } = req.body;

  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  const video = await Video.findById(videoId);
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  let watchHistory = await WatchHistory.findOne({ 
    user: req.user.id, 
    video: videoId 
  });

  if (watchHistory) {
    await watchHistory.updateProgress(watchedDuration || currentTime);
  } else {
    watchHistory = await WatchHistory.create({
      user: req.user.id,
      video: videoId,
      watchedDuration: watchedDuration || currentTime,
      totalDuration: video.duration,
      quality: 'auto',
      device: req.get('User-Agent')?.includes('Mobile') ? 'mobile' : 'web'
    });

    req.user.watchHistory.push(watchHistory._id);
    await req.user.save();
  }

  res.status(200).json({
    status: 'success',
    data: {
      watchProgress: watchHistory.watchProgress,
      isCompleted: watchHistory.isCompleted
    }
  });
});

const getWatchHistory = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  const history = await WatchHistory.getUserHistory(req.user.id, page, limit);

  res.status(200).json({
    status: 'success',
    results: history.length,
    data: {
      history
    }
  });
});

const getContinueWatching = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  const limit = parseInt(req.query.limit) || 10;

  const continueWatching = await WatchHistory.getContinueWatching(req.user.id, limit);

  res.status(200).json({
    status: 'success',
    results: continueWatching.length,
    data: {
      continueWatching
    }
  });
});

const getSeries = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status;
  const featured = req.query.featured;

  let query = { isPublished: true, isActive: true };

  if (status) {
    query.status = status;
  }

  if (featured === 'true') {
    query.featured = true;
  }

  const series = await Series.find(query)
    .sort({ publishedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Series.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: series.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: {
      series
    }
  });
});

const getSeriesById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const series = await Series.findById(id)
    .populate('addedBy', 'firstName lastName');

  if (!series) {
    return next(new AppError('Series not found', 404));
  }

  if (!series.isPublished) {
    return next(new AppError('This series is not available', 404));
  }

  // Get all videos in this series
  const videos = await Video.find({ 
    series: id, 
    isPublished: true, 
    isActive: true 
  })
    .sort({ seasonNumber: 1, episodeNumber: 1 });

  res.status(200).json({
    status: 'success',
    data: {
      series,
      videos
    }
  });
});

const getFeaturedContent = catchAsync(async (req, res, next) => {
  const limit = parseInt(req.query.limit) || 10;

  const [featuredSeries, recentVideos, popularVideos] = await Promise.all([
    Series.find({ featured: true, isPublished: true, isActive: true })
      .sort({ publishedAt: -1 })
      .limit(limit),
    
    Video.find({ isPublished: true, isActive: true })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('series', 'title'),
    
    Video.find({ isPublished: true, isActive: true })
      .sort({ viewCount: -1 })
      .limit(limit)
      .populate('series', 'title')
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      featuredSeries,
      recentVideos,
      popularVideos
    }
  });
});

module.exports = {
  getVideos,
  getVideo,
  streamVideo,
  updateWatchProgress,
  getWatchHistory,
  getContinueWatching,
  getSeries,
  getSeriesById,
  getFeaturedContent
};