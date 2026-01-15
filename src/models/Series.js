const mongoose = require('mongoose');

const seriesSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Series title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Series description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  thumbnailUrl: {
    type: String,
    required: [true, 'Series thumbnail is required'],
    trim: true
  },
  bannerUrl: {
    type: String,
    trim: true
  },
  seasons: [{
    seasonNumber: {
      type: Number,
      required: true,
      min: [1, 'Season number must be at least 1']
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    episodeCount: {
      type: Number,
      default: 0,
      min: [0, 'Episode count cannot be negative']
    },
    thumbnailUrl: {
      type: String,
      trim: true
    },
    isPublished: {
      type: Boolean,
      default: false
    },
    publishedAt: {
      type: Date,
      default: null
    }
  }],
  totalEpisodes: {
    type: Number,
    default: 0,
    min: [0, 'Total episodes cannot be negative']
  },
  totalSeasons: {
    type: Number,
    default: 0,
    min: [0, 'Total seasons cannot be negative']
  },
  status: {
    type: String,
    enum: ['ongoing', 'completed', 'hiatus'],
    default: 'ongoing'
  },
  genre: [{
    type: String,
    enum: ['reality', 'drama', 'comedy', 'action', 'thriller', 'romance', 'other'],
    lowercase: true
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  totalRatings: {
    type: Number,
    default: 0,
    min: [0, 'Total ratings cannot be negative']
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: {
    type: Date,
    default: null
  },
  featured: {
    type: Boolean,
    default: false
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

// Virtual for average rating
seriesSchema.virtual('averageRating').get(function() {
  return this.totalRatings > 0 ? this.rating / this.totalRatings : 0;
});

// Indexes for faster queries
seriesSchema.index({ title: 'text', description: 'text' });
seriesSchema.index({ isPublished: 1, publishedAt: -1 });
seriesSchema.index({ status: 1 });
seriesSchema.index({ genre: 1 });
seriesSchema.index({ tags: 1 });
seriesSchema.index({ featured: 1 });
seriesSchema.index({ createdAt: -1 });

// Pre-save middleware to update total seasons and episodes
seriesSchema.pre('save', function(next) {
  this.totalSeasons = this.seasons.length;
  this.totalEpisodes = this.seasons.reduce((total, season) => total + season.episodeCount, 0);
  
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

// Method to add a new season
seriesSchema.methods.addSeason = function(seasonData) {
  const newSeasonNumber = this.seasons.length + 1;
  const newSeason = {
    seasonNumber: newSeasonNumber,
    ...seasonData,
    episodeCount: 0
  };
  
  this.seasons.push(newSeason);
  return this.save();
};

// Method to update episode count for a season
seriesSchema.methods.updateSeasonEpisodeCount = function(seasonNumber, count) {
  const season = this.seasons.find(s => s.seasonNumber === seasonNumber);
  if (season) {
    season.episodeCount = count;
    return this.save();
  }
  throw new Error('Season not found');
};

// Static method to find featured series
seriesSchema.statics.findFeatured = function() {
  return this.find({ featured: true, isPublished: true, isActive: true })
    .sort({ publishedAt: -1 });
};

module.exports = mongoose.model('Series', seriesSchema);