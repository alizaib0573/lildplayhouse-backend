const mongoose = require('mongoose');

const pricingPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Plan name is required'],
    trim: true,
    maxlength: [100, 'Plan name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Plan description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    enum: ['USD', 'EUR', 'GBP'],
    default: 'USD'
  },
  billingInterval: {
    type: String,
    enum: ['month', 'year'],
    required: [true, 'Billing interval is required']
  },
  stripePriceId: {
    type: String,
    required: [true, 'Stripe price ID is required'],
    trim: true
  },
  stripeProductId: {
    type: String,
    required: [true, 'Stripe product ID is required'],
    trim: true
  },
  features: [{
    type: String,
    trim: true
  }],
  maxVideoQuality: {
    type: String,
    enum: ['720p', '1080p', '4K'],
    default: '1080p'
  },
  maxDevices: {
    type: Number,
    default: 2,
    min: [1, 'Max devices must be at least 1']
  },
  downloadAllowed: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  trialPeriodDays: {
    type: Number,
    default: 0,
    min: [0, 'Trial period cannot be negative']
  }
}, {
  timestamps: true
});

// Index for faster queries
pricingPlanSchema.index({ isActive: 1, price: 1 });
pricingPlanSchema.index({ billingInterval: 1 });

module.exports = mongoose.model('PricingPlan', pricingPlanSchema);