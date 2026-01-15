const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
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
  series: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Series',
    default: null
  },
  reminderTime: {
    type: Date,
    required: [true, 'Reminder time is required']
  },
  isNotified: {
    type: Boolean,
    default: false
  },
  notificationSentAt: {
    type: Date,
    default: null
  },
  type: {
    type: String,
    enum: ['video_release', 'episode_release', 'series_update', 'custom'],
    default: 'video_release'
  },
  message: {
    type: String,
    trim: true,
    maxlength: [500, 'Message cannot exceed 500 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  frequency: {
    type: String,
    enum: ['once', 'daily', 'weekly'],
    default: 'once'
  },
  nextReminder: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for faster queries
reminderSchema.index({ user: 1, reminderTime: 1 });
reminderSchema.index({ video: 1 });
reminderSchema.index({ isNotified: 1, reminderTime: 1 });
reminderSchema.index({ nextReminder: 1 });

// Pre-save middleware to set next reminder for recurring reminders
reminderSchema.pre('save', function(next) {
  if (this.isModified('reminderTime') && this.frequency !== 'once') {
    this.nextReminder = this.calculateNextReminder();
  }
  next();
});

// Method to calculate next reminder time
reminderSchema.methods.calculateNextReminder = function() {
  const now = new Date();
  let nextReminder = new Date(this.reminderTime);
  
  switch (this.frequency) {
    case 'daily':
      nextReminder.setDate(nextReminder.getDate() + 1);
      break;
    case 'weekly':
      nextReminder.setDate(nextReminder.getDate() + 7);
      break;
    case 'once':
    default:
      return null;
  }
  
  return nextReminder > now ? nextReminder : null;
};

// Method to mark as notified
reminderSchema.methods.markAsNotified = function() {
  this.isNotified = true;
  this.notificationSentAt = new Date();
  
  if (this.frequency !== 'once') {
    this.reminderTime = this.nextReminder;
    this.nextReminder = this.calculateNextReminder();
    this.isNotified = false;
  }
  
  return this.save();
};

// Static method to find pending reminders
reminderSchema.statics.findPendingReminders = function() {
  return this.find({
    isActive: true,
    isNotified: false,
    reminderTime: { $lte: new Date() }
  })
    .populate('user video series')
    .sort({ reminderTime: 1 });
};

// Static method to get user's reminders
reminderSchema.statics.getUserReminders = function(userId, includePast = false) {
  const query = { 
    user: userId, 
    isActive: true 
  };
  
  if (!includePast) {
    query.reminderTime = { $gte: new Date() };
  }
  
  return this.find(query)
    .populate('video series', 'title thumbnailUrl')
    .sort({ reminderTime: 1 });
};

module.exports = mongoose.model('Reminder', reminderSchema);