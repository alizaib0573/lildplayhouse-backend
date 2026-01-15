const { Reminder, Video, Series } = require('../models');
const { AppError, catchAsync } = require('../utils/helpers');

// Reminder Management
const createReminder = catchAsync(async (req, res, next) => {
  const { videoId, reminderTime, type, message } = req.body;

  // Verify video exists
  const video = await Video.findById(videoId);
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  // Check if reminder already exists
  const existingReminder = await Reminder.findOne({
    user: req.user.id,
    video: videoId
  });

  if (existingReminder) {
    return next(new AppError('Reminder already exists for this video', 400));
  }

  const reminder = await Reminder.create({
    user: req.user.id,
    video: videoId,
    series: video.series,
    reminderTime: new Date(reminderTime),
    type: type || 'video_release',
    message
  });

  // Add to user's reminders
  req.user.reminders.push(reminder._id);
  await req.user.save();

  res.status(201).json({
    status: 'success',
    data: {
      reminder
    }
  });
});

const getReminders = catchAsync(async (req, res, next) => {
  const { includePast = 'false' } = req.query;
  const includePastBoolean = includePast === 'true';

  const reminders = await Reminder.getUserReminders(req.user.id, includePastBoolean);

  res.status(200).json({
    status: 'success',
    results: reminders.length,
    data: {
      reminders
    }
  });
});

const updateReminder = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { reminderTime, message, isActive } = req.body;

  const reminder = await Reminder.findOne({
    _id: id,
    user: req.user.id
  });

  if (!reminder) {
    return next(new AppError('Reminder not found', 404));
  }

  const updateData = {};
  if (reminderTime) updateData.reminderTime = new Date(reminderTime);
  if (message !== undefined) updateData.message = message;
  if (isActive !== undefined) updateData.isActive = isActive;

  Object.assign(reminder, updateData);
  await reminder.save();

  res.status(200).json({
    status: 'success',
    data: {
      reminder
    }
  });
});

const deleteReminder = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const reminder = await Reminder.findOne({
    _id: id,
    user: req.user.id
  });

  if (!reminder) {
    return next(new AppError('Reminder not found', 404));
  }

  await Reminder.findByIdAndDelete(id);

  // Remove from user's reminders
  req.user.reminders = req.user.reminders.filter(r => r.toString() !== id);
  await req.user.save();

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Watch History Management
const getWatchHistory = catchAsync(async (req, res, next) => {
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

const updateWatchProgress = catchAsync(async (req, res, next) => {
  const { videoId } = req.params;
  const { watchedDuration, currentTime } = req.body;

  const video = await Video.findById(videoId);
  if (!video) {
    return next(new AppError('Video not found', 404));
  }

  const progress = currentTime || watchedDuration;
  if (!progress || progress < 0) {
    return next(new AppError('Valid progress time is required', 400));
  }

  let watchHistory = await WatchHistory.findOne({
    user: req.user.id,
    video: videoId
  });

  if (watchHistory) {
    await watchHistory.updateProgress(progress);
  } else {
    watchHistory = await WatchHistory.create({
      user: req.user.id,
      video: videoId,
      watchedDuration: progress,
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
      isCompleted: watchHistory.isCompleted,
      watchedDuration: watchHistory.watchedDuration
    }
  });
});

const markVideoAsCompleted = catchAsync(async (req, res, next) => {
  const { videoId } = req.params;

  const watchHistory = await WatchHistory.findOne({
    user: req.user.id,
    video: videoId
  });

  if (!watchHistory) {
    return next(new AppError('Watch history not found for this video', 404));
  }

  watchHistory.isCompleted = true;
  watchHistory.watchProgress = 100;
  await watchHistory.save();

  res.status(200).json({
    status: 'success',
    data: {
      watchHistory
    }
  });
});

const removeFromWatchHistory = catchAsync(async (req, res, next) => {
  const { videoId } = req.params;

  const watchHistory = await WatchHistory.findOne({
    user: req.user.id,
    video: videoId
  });

  if (!watchHistory) {
    return next(new AppError('Watch history not found for this video', 404));
  }

  await WatchHistory.findByIdAndDelete(watchHistory._id);

  // Remove from user's watch history
  req.user.watchHistory = req.user.watchHistory.filter(
    h => h.toString() !== watchHistory._id.toString()
  );
  await req.user.save();

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Account Management
const updateProfile = catchAsync(async (req, res, next) => {
  const { firstName, lastName } = req.body;
  
  const updateData = {};
  if (firstName) updateData.firstName = firstName;
  if (lastName) updateData.lastName = lastName;

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    { new: true, runValidators: true }
  ).populate('subscription');

  res.status(200).json({
    status: 'success',
    data: {
      user: updatedUser.getPublicProfile()
    }
  });
});

const updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return next(new AppError('Current password and new password are required', 400));
  }

  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 401));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Password updated successfully'
  });
});

const deleteAccount = catchAsync(async (req, res, next) => {
  const { password } = req.body;

  if (!password) {
    return next(new AppError('Password is required to delete account', 400));
  }

  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.comparePassword(password))) {
    return next(new AppError('Password is incorrect', 401));
  }

  // Soft delete (deactivate account)
  user.isActive = false;
  await user.save();

  res.status(204).json({
    status: 'success',
    data: null
  });
});

const getPreferences = catchAsync(async (req, res, next) => {
  // This would be expanded with user preferences
  const preferences = {
    autoplay: true,
    quality: 'auto',
    subtitles: false,
    notifications: {
      email: true,
      push: false
    }
  };

  res.status(200).json({
    status: 'success',
    data: {
      preferences
    }
  });
});

const updatePreferences = catchAsync(async (req, res, next) => {
  const { preferences } = req.body;

  // This would save user preferences to database
  // For now, just return success

  res.status(200).json({
    status: 'success',
    data: {
      preferences
    }
  });
});

module.exports = {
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
};