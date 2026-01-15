const mongoose = require('mongoose');

const paymentTransactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription',
    required: [true, 'Subscription is required']
  },
  stripePaymentIntentId: {
    type: String,
    required: [true, 'Stripe payment intent ID is required'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    enum: ['USD', 'EUR', 'GBP'],
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'canceled', 'refunded'],
    required: [true, 'Status is required']
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'bank_transfer', 'paypal', 'other'],
    default: 'card'
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  failureReason: {
    type: String,
    trim: true
  },
  refundedAmount: {
    type: Number,
    default: 0,
    min: [0, 'Refunded amount cannot be negative']
  },
  refundedAt: {
    type: Date,
    default: null
  },
  invoiceUrl: {
    type: String,
    trim: true
  },
  receiptUrl: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Indexes for faster queries
paymentTransactionSchema.index({ user: 1, createdAt: -1 });
paymentTransactionSchema.index({ subscription: 1 });
paymentTransactionSchema.index({ stripePaymentIntentId: 1 }, { unique: true });
paymentTransactionSchema.index({ status: 1 });
paymentTransactionSchema.index({ createdAt: -1 });

// Static method to get user's payment history
paymentTransactionSchema.statics.getUserPaymentHistory = function(userId, page = 1, limit = 20) {
  return this.find({ user: userId })
    .populate('subscription', 'status currentPeriodEnd')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
};

// Static method to get transaction statistics
paymentTransactionSchema.statics.getTransactionStats = function(startDate, endDate) {
  const matchStage = {
    createdAt: {
      $gte: startDate,
      $lte: endDate
    }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);
};

// Method to refund transaction
paymentTransactionSchema.methods.refund = function(refundAmount) {
  this.status = 'refunded';
  this.refundedAmount = refundAmount || this.amount;
  this.refundedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('PaymentTransaction', paymentTransactionSchema);