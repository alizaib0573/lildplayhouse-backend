const mongoose = require('mongoose');
const Admin = require('./src/models/Admin');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lild-playhouse';
    
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@lildplayhouse.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.email);
      console.log('Login credentials:');
      console.log('Email: admin@lildplayhouse.com');
      console.log('Password: admin123');
    } else {
      // Create default admin
      const admin = await Admin.create({
        email: 'admin@lildplayhouse.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'super_admin',
        permissions: [
          'user_management',
          'video_management', 
          'series_management',
          'subscription_management',
          'analytics_view',
          'content_moderation',
          'pricing_management',
          'system_settings'
        ]
      });

      console.log('Default admin created successfully!');
      console.log('Login credentials:');
      console.log('Email: admin@lildplayhouse.com');
      console.log('Password: admin123');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();