const { PricingPlan, Subscription, PaymentTransaction, User } = require('../models');
const { AppError, catchAsync } = require('../utils/helpers');
const logger = require('../utils/logger');

// Dummy Stripe service for testing
const dummyStripe = {
  customers: {
    create: async (data) => {
      logger.info(`Dummy Stripe: Creating customer for ${data.email}`);
      return {
        id: `cus_dummy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email: data.email,
        name: data.name,
        metadata: data.metadata
      };
    }
  },
  checkout: {
    sessions: {
      create: async (data) => {
        logger.info(`Dummy Stripe: Creating checkout session for customer ${data.customer}`);
        return {
          id: `cs_dummy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          url: `https://checkout.stripe.com/pay/cs_dummy_${Date.now()}`,
          customer: data.customer,
          metadata: data.metadata
        };
      }
    }
  },
  subscriptions: {
    create: async (data) => {
      logger.info(`Dummy Stripe: Creating subscription for customer ${data.customer}`);
      const mockSubscriptionId = `sub_dummy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return {
        id: mockSubscriptionId,
        customer: data.customer,
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60), // 30 days from now
        trial_start: null,
        trial_end: null,
        latest_invoice: {
          payment_intent: {
            client_secret: `pi_dummy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_secret_${Math.random().toString(36).substr(2, 9)}`
          }
        },
        metadata: data.metadata
      };
    },
    retrieve: async (subscriptionId) => {
      logger.info(`Dummy Stripe: Retrieving subscription ${subscriptionId}`);
      return {
        id: subscriptionId,
        customer: 'cus_dummy_customer',
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
        items: {
          data: [
            {
              id: `si_dummy_${Date.now()}`,
              price: 'price_dummy_monthly'
            }
          ]
        }
      };
    },
    update: async (subscriptionId, data) => {
      logger.info(`Dummy Stripe: Updating subscription ${subscriptionId}`);
      return {
        id: subscriptionId,
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
        cancel_at_period_end: data.cancel_at_period_end || false
      };
    }
  },
  webhooks: {
    constructEvent: (payload, signature, secret) => {
      logger.info(`Dummy Stripe: Constructing webhook event`);
      return {
        type: 'customer.subscription.created',
        data: {
          object: {
            id: `sub_dummy_${Date.now()}`,
            metadata: { userId: 'dummy_user_id', pricingPlanId: 'dummy_plan_id' },
            status: 'active',
            current_period_start: Math.floor(Date.now() / 1000),
            current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60)
          }
        }
      };
    }
  }
};

const createCustomer = catchAsync(async (req, res, next) => {
  const { email, name } = req.body;

  if (!email || !name) {
    return next(new AppError('Email and name are required', 400));
  }

  try {
    const customer = await dummyStripe.customers.create({
      email,
      name,
      metadata: {
        userId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      data: {
        customerId: customer.id,
        email: customer.email
      }
    });
  } catch (error) {
    logger.error('Dummy Stripe customer creation error:', error);
    return next(new AppError('Failed to create customer', 500));
  }
});

const getPricingPlans = catchAsync(async (req, res, next) => {
  const plans = await PricingPlan.find({ isActive: true }).sort({ price: 1 });

  res.status(200).json({
    status: 'success',
    results: plans.length,
    data: {
      plans
    }
  });
});

const createCheckoutSession = catchAsync(async (req, res, next) => {
  const { pricingPlanId, successUrl, cancelUrl } = req.body;

  if (!pricingPlanId || !successUrl || !cancelUrl) {
    return next(new AppError('Pricing plan ID, success URL, and cancel URL are required', 400));
  }

  const pricingPlan = await PricingPlan.findById(pricingPlanId);
  if (!pricingPlan) {
    return next(new AppError('Pricing plan not found', 404));
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  let customerId = user.stripeCustomerId;

  // Create customer if doesn't exist
  if (!customerId) {
    try {
      const customer = await dummyStripe.customers.create({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        metadata: {
          userId: user._id.toString()
        }
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    } catch (error) {
      logger.error('Dummy Stripe customer creation error:', error);
      return next(new AppError('Failed to create customer', 500));
    }
  }

  try {
    const session = await dummyStripe.checkout.sessions.create({
      customer: customerId,
      metadata: {
        userId: req.user.id,
        pricingPlanId: pricingPlanId
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        sessionId: session.id,
        url: session.url
      }
    });
  } catch (error) {
    logger.error('Dummy Stripe checkout session creation error:', error);
    return next(new AppError('Failed to create checkout session', 500));
  }
});

const createSubscription = catchAsync(async (req, res, next) => {
  const { pricingPlanId, paymentMethodId } = req.body;

  if (!pricingPlanId || !paymentMethodId) {
    return next(new AppError('Pricing plan ID and payment method ID are required', 400));
  }

  const pricingPlan = await PricingPlan.findById(pricingPlanId);
  if (!pricingPlan) {
    return next(new AppError('Pricing plan not found', 404));
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  let customerId = user.stripeCustomerId;

  if (!customerId) {
    return next(new AppError('Customer ID not found. Please create a customer first.', 400));
  }

  try {
    const subscription = await dummyStripe.subscriptions.create({
      customer: customerId,
      metadata: {
        userId: req.user.id,
        pricingPlanId: pricingPlanId
      }
    });

    const subscriptionData = {
      user: req.user.id,
      pricingPlan: pricingPlanId,
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: customerId,
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      trialStart: subscription.trial_start ? new Date(subscription.trial_start * 1000) : null,
      trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null
    };

    const newSubscription = await Subscription.create(subscriptionData);

    user.subscription = newSubscription._id;
    await user.save();

    res.status(201).json({
      status: 'success',
      data: {
        subscriptionId: subscription.id,
        clientSecret: subscription.latest_invoice.payment_intent.client_secret,
        subscription: newSubscription
      }
    });
  } catch (error) {
    logger.error('Dummy Stripe subscription creation error:', error);
    return next(new AppError('Failed to create subscription', 500));
  }
});

const cancelSubscription = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate('subscription');
  
  if (!user.subscription) {
    return next(new AppError('No active subscription found', 404));
  }

  try {
    const subscription = await dummyStripe.subscriptions.update(
      user.subscription.stripeSubscriptionId,
      { cancel_at_period_end: true }
    );

    user.subscription.cancelAtPeriodEnd = true;
    await user.subscription.save();

    res.status(200).json({
      status: 'success',
      message: 'Subscription will be canceled at end of current billing period',
      data: {
        subscription: user.subscription
      }
    });
  } catch (error) {
    logger.error('Dummy Stripe subscription cancellation error:', error);
    return next(new AppError('Failed to cancel subscription', 500));
  }
});

const updateSubscription = catchAsync(async (req, res, next) => {
  const { newPricingPlanId } = req.body;

  if (!newPricingPlanId) {
    return next(new AppError('New pricing plan ID is required', 400));
  }

  const newPricingPlan = await PricingPlan.findById(newPricingPlanId);
  if (!newPricingPlan) {
    return next(new AppError('New pricing plan not found', 404));
  }

  const user = await User.findById(req.user.id).populate('subscription');
  
  if (!user.subscription) {
    return next(new AppError('No active subscription found', 404));
  }

  try {
    const subscription = await dummyStripe.subscriptions.retrieve(user.subscription.stripeSubscriptionId);
    
    const updatedSubscription = await dummyStripe.subscriptions.update(
      user.subscription.stripeSubscriptionId,
      {
        items: [{
          id: subscription.items.data[0].id,
          price: newPricingPlan.stripePriceId,
        }],
      }
    );

    user.subscription.pricingPlan = newPricingPlanId;
    await user.subscription.save();

    res.status(200).json({
      status: 'success',
      message: 'Subscription updated successfully',
      data: {
        subscription: user.subscription
      }
    });
  } catch (error) {
    logger.error('Dummy Stripe subscription update error:', error);
    return next(new AppError('Failed to update subscription', 500));
  }
});

const getSubscription = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate({
    path: 'subscription',
    populate: {
      path: 'pricingPlan'
    }
  });

  if (!user.subscription) {
    return res.status(200).json({
      status: 'success',
      data: {
        subscription: null
      }
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      subscription: user.subscription
    }
  });
});

const getPaymentHistory = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const transactions = await PaymentTransaction.getUserPaymentHistory(req.user.id, page, limit);

  res.status(200).json({
    status: 'success',
    results: transactions.length,
    data: {
      transactions
    }
  });
});

// Dummy Stripe webhook handler
const stripeWebhook = catchAsync(async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = dummyStripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'customer.subscription.created':
      await handleSubscriptionCreated(event.data.object);
      break;
    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object);
      break;
    case 'invoice.payment_succeeded':
      await handlePaymentSucceeded(event.data.object);
      break;
    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object);
      break;
    default:
      logger.info(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

const handleSubscriptionCreated = async (subscription) => {
  const { userId, pricingPlanId } = subscription.metadata;
  
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscription.id },
    {
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      trialStart: subscription.trial_start ? new Date(subscription.trial_start * 1000) : null,
      trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null
    }
  );

  logger.info(`Subscription created for user ${userId}`);
};

const handleSubscriptionUpdated = async (subscription) => {
  const { userId } = subscription.metadata;
  
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscription.id },
    {
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end
    }
  );

  logger.info(`Subscription updated for user ${userId}`);
};

const handleSubscriptionDeleted = async (subscription) => {
  const { userId } = subscription.metadata;
  
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscription.id },
    {
      status: 'canceled',
      isActive: false,
      canceledAt: new Date()
    }
  );

  await User.findOneAndUpdate(
    { _id: userId },
    { $unset: { subscription: 1 } }
  );

  logger.info(`Subscription deleted for user ${userId}`);
};

const handlePaymentSucceeded = async (invoice) => {
  const subscriptionId = invoice.subscription;
  
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscriptionId },
    {
      status: 'active',
      lastPaymentAt: new Date(invoice.created * 1000)
    }
  );

  // Create payment transaction record
  const subscription = await Subscription.findOne({ stripeSubscriptionId: subscriptionId });
  if (subscription && invoice.payment_intent) {
    await PaymentTransaction.create({
      user: subscription.user,
      subscription: subscription._id,
      stripePaymentIntentId: invoice.payment_intent,
      amount: invoice.amount_paid / 100,
      currency: invoice.currency.toUpperCase(),
      status: 'succeeded',
      description: `Payment for subscription - ${new Date(invoice.created * 1000).toLocaleDateString()}`,
      receiptUrl: invoice.receipt_pdf ? invoice.hosted_invoice_url : null
    });
  }

  logger.info(`Payment succeeded for subscription ${subscriptionId}`);
};

const handlePaymentFailed = async (invoice) => {
  const subscriptionId = invoice.subscription;
  
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscriptionId },
    {
      status: 'past_due'
    }
  );

  logger.info(`Payment failed for subscription ${subscriptionId}`);
};

module.exports = {
  createCustomer,
  getPricingPlans,
  createCheckoutSession,
  createSubscription,
  cancelSubscription,
  updateSubscription,
  getSubscription,
  getPaymentHistory,
  stripeWebhook
};