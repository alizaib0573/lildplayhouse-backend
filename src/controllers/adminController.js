const { Video, Series, User, Admin } = require('../models');
const { AppError, catchAsync } = require('../utils/helpers');

// Video Management
const getAllVideos = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status;
  const category = req.query.category;
  const search = req.query.search;
  const seriesId = req.query.series;

  let query = {};

  if (status) {
    query.isPublished = status === 'published';
  }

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
    .populate('series', 'title')
    .populate('addedBy', 'firstName lastName')
    .sort({ createdAt: -1 })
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

const createVideo = catchAsync(async (req, res, next) => {
  const videoData = {
    ...req.body,
    addedBy: req.admin.id
  };

  const video = await Video.create(videoData);
  
  // Update series episode count if video is part of a series
  if (video.series) {
    await updateSeriesEpisodeCount(video.series);
  }

  res.status(201).json({
    status: 'success',
    data: {
      video
    }
  });
});

const getVideo = catchAsync(async (req, res, next) => {
  const video = await Video.findById(req.params.id)
    .populate('series', 'title seasons')
    .populate('addedBy', 'firstName lastName');

  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      video
    }
  });
});

const updateVideo = catchAsync(async (req, res, next) => {
  const video = await Video.findById(req.params.id);
  
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  // Store old series ID if series is being changed
  const oldSeriesId = video.series;

  Object.assign(video, req.body);
  await video.save();

  // Update series episode counts if series changed
  if (oldSeriesId && oldSeriesId.toString() !== video.series?.toString()) {
    if (oldSeriesId) await updateSeriesEpisodeCount(oldSeriesId);
    if (video.series) await updateSeriesEpisodeCount(video.series);
  }

  res.status(200).json({
    status: 'success',
    data: {
      video
    }
  });
});

const deleteVideo = catchAsync(async (req, res, next) => {
  const video = await Video.findById(req.params.id);
  
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  const seriesId = video.series;

  await Video.findByIdAndDelete(req.params.id);

  // Update series episode count
  if (seriesId) {
    await updateSeriesEpisodeCount(seriesId);
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
});

const publishVideo = catchAsync(async (req, res, next) => {
  const video = await Video.findById(req.params.id);
  
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  video.isPublished = true;
  video.publishedAt = new Date();
  await video.save();

  res.status(200).json({
    status: 'success',
    data: {
      video
    }
  });
});

const unpublishVideo = catchAsync(async (req, res, next) => {
  const video = await Video.findById(req.params.id);
  
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  video.isPublished = false;
  await video.save();

  res.status(200).json({
    status: 'success',
    data: {
      video
    }
  });
});

// Series Management
const getAllSeries = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status;
  const search = req.query.search;

  let query = {};

  if (status) {
    query.isPublished = status === 'published';
  }

  if (search) {
    query.$text = { $search: search };
  }

  const series = await Series.find(query)
    .populate('addedBy', 'firstName lastName')
    .sort({ createdAt: -1 })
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

const createSeries = catchAsync(async (req, res, next) => {
  const seriesData = {
    ...req.body,
    addedBy: req.admin.id
  };

  const series = await Series.create(seriesData);

  res.status(201).json({
    status: 'success',
    data: {
      series
    }
  });
});

const getSeries = catchAsync(async (req, res, next) => {
  const series = await Series.findById(req.params.id)
    .populate('addedBy', 'firstName lastName');

  if (!series) {
    return next(new AppError('Series not found', 404));
  }

  // Get all videos in this series
  const videos = await Video.find({ series: req.params.id })
    .sort({ seasonNumber: 1, episodeNumber: 1 });

  res.status(200).json({
    status: 'success',
    data: {
      series,
      videos
    }
  });
});

const updateSeries = catchAsync(async (req, res, next) => {
  const series = await Series.findById(req.params.id);
  
  if (!series) {
    return next(new AppError('Series not found', 404));
  }

  Object.assign(series, req.body);
  await series.save();

  res.status(200).json({
    status: 'success',
    data: {
      series
    }
  });
});

const deleteSeries = catchAsync(async (req, res, next) => {
  const series = await Series.findById(req.params.id);
  
  if (!series) {
    return next(new AppError('Series not found', 404));
  }

  // Delete all videos in this series
  await Video.deleteMany({ series: req.params.id });

  await Series.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null
  });
});

const addSeason = catchAsync(async (req, res, next) => {
  const { title, description } = req.body;
  
  const series = await Series.findById(req.params.id);
  if (!series) {
    return next(new AppError('Series not found', 404));
  }

  await series.addSeason({ title, description });

  res.status(200).json({
    status: 'success',
    data: {
      series
    }
  });
});

const updateSeriesEpisodeCount = async (seriesId) => {
  if (!seriesId) return;
  
  const episodeCounts = await Video.aggregate([
    { $match: { series: seriesId } },
    { $group: { _id: '$seasonNumber', count: { $sum: 1 } } }
  ]);

  const series = await Series.findById(seriesId);
  if (!series) return;

  episodeCounts.forEach(({ _id, count }) => {
    const season = series.seasons.find(s => s.seasonNumber === _id);
    if (season) {
      season.episodeCount = count;
    }
  });

  await series.save();
};

// User Management
const getAllUsers = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status;
  const search = req.query.search;

  let query = {};

  if (status) {
    query.isActive = status === 'active';
  }

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const users = await User.find(query)
    .populate('subscription')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await User.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: users.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: {
      users: users.map(user => user.getPublicProfile())
    }
  });
});

const getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id)
    .populate('subscription')
    .populate('watchHistory')
    .populate('reminders');

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user: user.getPublicProfile()
    }
  });
});

const updateUserStatus = catchAsync(async (req, res, next) => {
  const { isActive } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  user.isActive = isActive;
  await user.save();

  res.status(200).json({
    status: 'success',
    data: {
      user: user.getPublicProfile()
    }
  });
});

// Analytics
const getDashboardStats = catchAsync(async (req, res, next) => {
  const [
    totalUsers,
    activeUsers,
    totalVideos,
    publishedVideos,
    totalSeries,
    activeSubscriptions
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Video.countDocuments(),
    Video.countDocuments({ isPublished: true }),
    Series.countDocuments(),
    Subscription.countDocuments({ status: 'active' })
  ]);

  const [
    recentUsers,
    recentVideos,
    topVideos,
    subscriptionStats
  ] = await Promise.all([
    User.find().sort({ createdAt: -1 }).limit(5),
    Video.find().sort({ createdAt: -1 }).limit(5).populate('series', 'title'),
    Video.find().sort({ viewCount: -1 }).limit(5).populate('series', 'title'),
    Subscription.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        totalUsers,
        activeUsers,
        totalVideos,
        publishedVideos,
        totalSeries,
        activeSubscriptions
      },
      recent: {
        users: recentUsers.map(user => user.getPublicProfile()),
        videos,
        topVideos
      },
      subscriptionStats
    }
  });
});

module.exports = {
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
};