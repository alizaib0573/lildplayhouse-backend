const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  pricingPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PricingPlan',
    required: [true, 'Pricing plan is required']
  },
  status: {
    type: String,
    enum: ['active', 'canceled', 'past_due', 'unpaid', 'trialing'],
    default: 'active'
  },
  stripeSubscriptionId: {
    type: String,
    required: [true, 'Stripe subscription ID is required'],
    trim: true
  },
  stripeCustomerId: {
    type: String,
    required: [true, 'Stripe customer ID is required'],
    trim: true
  },
  currentPeriodStart: {
    type: Date,
    required: true
  },
  currentPeriodEnd: {
    type: Date,
    required: true
  },
  cancelAtPeriodEnd: {
    type: Boolean,
    default: false
  },
  canceledAt: {
    type: Date,
    default: null
  },
  trialStart: {
    type: Date,
    default: null
  },
  trialEnd: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastPaymentAt: {
    type: Date,
    default: null
  },
  nextPaymentAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for days until renewal
subscriptionSchema.virtual('daysUntilRenewal').get(function() {
  if (!this.currentPeriodEnd) return null;
  const now = new Date();
  const diffTime = this.currentPeriodEnd - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for is in trial
subscriptionSchema.virtual('isInTrial').get(function() {
  return this.status === 'trialing' && this.trialEnd && this.trialEnd > new Date();
});

// Virtual for trial days left
subscriptionSchema.virtual('trialDaysLeft').get(function() {
  if (!this.isInTrial || !this.trialEnd) return 0;
  const now = new Date();
  const diffTime = this.trialEnd - now;
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
});

// Indexes for faster queries
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ stripeSubscriptionId: 1 });
subscriptionSchema.index({ stripeCustomerId: 1 });
subscriptionSchema.index({ currentPeriodEnd: 1 });

// Pre-save middleware to update nextPaymentAt
subscriptionSchema.pre('save', function(next) {
  if (this.isModified('currentPeriodEnd') && !this.cancelAtPeriodEnd) {
    this.nextPaymentAt = this.currentPeriodEnd;
  }
  next();
});

// Static method to find subscriptions expiring soon
subscriptionSchema.statics.findExpiringSoon = function(days = 7) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    status: 'active',
    isActive: true,
    cancelAtPeriodEnd: false,
    currentPeriodEnd: {
      $gte: new Date(),
      $lte: futureDate
    }
  }).populate('user pricingPlan');
};

// Method to check if subscription is valid
subscriptionSchema.methods.isValid = function() {
  return this.isActive && 
         this.status === 'active' && 
         this.currentPeriodEnd > new Date();
};

// Method to get subscription info
subscriptionSchema.methods.getSubscriptionInfo = function() {
  return {
    status: this.status,
    isActive: this.isActive,
    currentPeriodStart: this.currentPeriodStart,
    currentPeriodEnd: this.currentPeriodEnd,
    cancelAtPeriodEnd: this.cancelAtPeriodEnd,
    daysUntilRenewal: this.daysUntilRenewal,
    isInTrial: this.isInTrial,
    trialDaysLeft: this.trialDaysLeft
  };
};

module.exports = mongoose.model('Subscription', subscriptionSchema);