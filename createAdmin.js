const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const { Admin } = require('./src/models');

const createAdminUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@lildplayhouse.com' });
    if (existingAdmin) {
      console.log('Admin user already exists!');
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('AdminPass123', salt);

    // Create admin user
    const admin = await Admin.create({
      email: 'admin@lildplayhouse.com',
      password: hashedPassword,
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
      ],
      isActive: true
    });

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@lildplayhouse.com');
    console.log('🔑 Password: AdminPass123');
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

createAdminUser();