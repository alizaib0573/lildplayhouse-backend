const mongoose = require('mongoose');

const watchHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  video: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: [true, 'Video is required']
  },
  watchedDuration: {
    type: Number, // in seconds
    default: 0,
    min: [0, 'Watched duration cannot be negative']
  },
  totalDuration: {
    type: Number, // in seconds
    required: [true, 'Total video duration is required'],
    min: [1, 'Total duration must be at least 1 second']
  },
  watchProgress: {
    type: Number, // percentage (0-100)
    default: 0,
    min: [0, 'Watch progress cannot be negative'],
    max: [100, 'Watch progress cannot exceed 100']
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  lastWatchedAt: {
    type: Date,
    default: Date.now
  },
  watchCount: {
    type: Number,
    default: 1,
    min: [1, 'Watch count cannot be less than 1']
  },
  quality: {
    type: String,
    enum: ['auto', '720p', '1080p', '4K'],
    default: 'auto'
  },
  device: {
    type: String,
    enum: ['web', 'mobile', 'tablet', 'tv', 'other'],
    default: 'web'
  }
}, {
  timestamps: true
});

// Compound index for unique user-video combinations
watchHistorySchema.index({ user: 1, video: 1 }, { unique: true });

// Indexes for faster queries
watchHistorySchema.index({ user: 1, lastWatchedAt: -1 });
watchHistorySchema.index({ video: 1 });
watchHistorySchema.index({ isCompleted: 1 });

// Pre-save middleware to update watch progress and completion status
watchHistorySchema.pre('save', function(next) {
  if (this.totalDuration > 0) {
    this.watchProgress = Math.min(100, (this.watchedDuration / this.totalDuration) * 100);
    this.isCompleted = this.watchProgress >= 90; // Consider 90% as completed
  }
  next();
});

// Method to update watch progress
watchHistorySchema.methods.updateProgress = function(watchedDuration) {
  this.watchedDuration = Math.max(this.watchedDuration, watchedDuration);
  this.lastWatchedAt = new Date();
  
  if (this.totalDuration > 0) {
    this.watchProgress = Math.min(100, (this.watchedDuration / this.totalDuration) * 100);
    this.isCompleted = this.watchProgress >= 90;
  }
  
  return this.save();
};

// Method to increment watch count
watchHistorySchema.methods.incrementWatchCount = function() {
  this.watchCount += 1;
  this.lastWatchedAt = new Date();
  return this.save();
};

// Static method to get user's watch history
watchHistorySchema.statics.getUserHistory = function(userId, page = 1, limit = 20) {
  return this.find({ user: userId })
    .populate('video', 'title thumbnailUrl duration')
    .sort({ lastWatchedAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
};

// Static method to get user's continue watching
watchHistorySchema.statics.getContinueWatching = function(userId, limit = 10) {
  return this.find({ 
    user: userId, 
    isCompleted: false,
    watchProgress: { $gt: 0, $lt: 90 }
  })
    .populate('video', 'title thumbnailUrl duration')
    .sort({ lastWatchedAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('WatchHistory', watchHistorySchema);