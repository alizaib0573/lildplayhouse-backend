const express = require('express');
const {
  createCustomer,
  getPricingPlans,
  createCheckoutSession,
  createSubscription,
  cancelSubscription,
  updateSubscription,
  getSubscription,
  getPaymentHistory,
  stripeWebhook
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/pricing-plans', getPricingPlans);

// Protected routes
router.use(protect);

router.post('/customer', createCustomer);
router.post('/checkout-session', createCheckoutSession);
router.post('/subscription', createSubscription);
router.patch('/subscription/cancel', cancelSubscription);
router.patch('/subscription/update', updateSubscription);
router.get('/subscription', getSubscription);
router.get('/payment-history', getPaymentHistory);

// Webhook route (no auth required)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;