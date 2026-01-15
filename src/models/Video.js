const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Video title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Video description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  videoUrl: {
    type: String,
    required: [true, 'Video URL is required'],
    trim: true
  },
  thumbnailUrl: {
    type: String,
    required: [true, 'Thumbnail URL is required'],
    trim: true
  },
  duration: {
    type: Number, // in seconds
    required: [true, 'Video duration is required'],
    min: [1, 'Duration must be at least 1 second']
  },
  series: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Series',
    default: null
  },
  episodeNumber: {
    type: Number,
    min: [1, 'Episode number must be at least 1'],
    default: null
  },
  seasonNumber: {
    type: Number,
    min: [1, 'Season number must be at least 1'],
    default: null
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isScheduled: {
    type: Boolean,
    default: false
  },
  scheduledAt: {
    type: Date,
    default: null
  },
  publishedAt: {
    type: Date,
    default: null
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  category: {
    type: String,
    enum: ['episode', 'behind_the_scenes', 'interview', 'trailer', 'highlight', 'other'],
    default: 'episode'
  },
  viewCount: {
    type: Number,
    default: 0,
    min: [0, 'View count cannot be negative']
  },
  likes: {
    type: Number,
    default: 0,
    min: [0, 'Likes cannot be negative']
  },
  dislikes: {
    type: Number,
    default: 0,
    min: [0, 'Dislikes cannot be negative']
  },
  quality: {
    type: String,
    enum: ['720p', '1080p', '4K'],
    default: '1080p'
  },
  fileSize: {
    type: Number, // in bytes
    required: [true, 'File size is required'],
    min: [1, 'File size must be at least 1 byte']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted duration
videoSchema.virtual('formattedDuration').get(function() {
  const hours = Math.floor(this.duration / 3600);
  const minutes = Math.floor((this.duration % 3600) / 60);
  const seconds = this.duration % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Virtual for formatted file size
videoSchema.virtual('formattedFileSize').get(function() {
  const bytes = this.fileSize;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Indexes for faster queries
videoSchema.index({ title: 'text', description: 'text' });
videoSchema.index({ series: 1, episodeNumber: 1 });
videoSchema.index({ isPublished: 1, publishedAt: -1 });
videoSchema.index({ scheduledAt: 1 });
videoSchema.index({ category: 1 });
videoSchema.index({ tags: 1 });
videoSchema.index({ createdAt: -1 });

// Pre-save middleware to set publishedAt
videoSchema.pre('save', function(next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Static method to find scheduled videos that need to be published
videoSchema.statics.findScheduledToPublish = function() {
  return this.find({
    isScheduled: true,
    scheduledAt: { $lte: new Date() },
    isPublished: false
  });
};

// Method to check if user can access this video
videoSchema.methods.canUserAccess = function(user) {
  if (!this.isPublished) return false;
  
  // Check if user has active subscription
  if (!user || !user.subscription) return false;
  
  return user.subscription.isActive && user.subscription.status === 'active';
};

module.exports = mongoose.model('Video', videoSchema);