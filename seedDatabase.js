const mongoose = require('mongoose');
require('dotenv').config();
const { PricingPlan } = require('./src/models');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing pricing plans
    await PricingPlan.deleteMany({});
    console.log('Cleared existing pricing plans');

    // Create pricing plans
    const pricingPlans = [
      {
        name: 'Basic',
        description: 'Access to all videos in 720p quality',
        price: 9.99,
        billingInterval: 'month',
        stripePriceId: 'price_dummy_basic_monthly',
        stripeProductId: 'prod_dummy_basic',
        features: [
          'Unlimited video streaming',
          '720p video quality',
          'Watch on 1 device at a time',
          'No downloads'
        ],
        maxVideoQuality: '720p',
        maxDevices: 1,
        downloadAllowed: false,
        isActive: true,
        trialPeriodDays: 7
      },
      {
        name: 'Premium',
        description: 'Full HD quality and multiple devices',
        price: 14.99,
        billingInterval: 'month',
        stripePriceId: 'price_dummy_premium_monthly',
        stripeProductId: 'prod_dummy_premium',
        features: [
          'Unlimited video streaming',
          '1080p Full HD quality',
          'Watch on 2 devices at a time',
          'Download for offline viewing'
        ],
        maxVideoQuality: '1080p',
        maxDevices: 2,
        downloadAllowed: true,
        isPopular: true,
        isActive: true,
        trialPeriodDays: 14
      },
      {
        name: 'Premium Annual',
        description: 'Best value - save 2 months',
        price: 149.99,
        billingInterval: 'year',
        stripePriceId: 'price_dummy_premium_yearly',
        stripeProductId: 'prod_dummy_premium_yearly',
        features: [
          'Unlimited video streaming',
          '1080p Full HD quality',
          'Watch on 2 devices at a time',
          'Download for offline viewing',
          'Save 2 months compared to monthly'
        ],
        maxVideoQuality: '1080p',
        maxDevices: 2,
        downloadAllowed: true,
        isActive: true,
        trialPeriodDays: 30
      }
    ];

    await PricingPlan.insertMany(pricingPlans);
    console.log('Created pricing plans');

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

seedDatabase();