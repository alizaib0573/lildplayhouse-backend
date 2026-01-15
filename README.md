# Lil D's Playhouse - Backend & Admin Panel Setup Guide

## 🚀 Overview

This guide will help you set up the complete backend and admin panel for the Lil D's Playhouse streaming platform. The backend includes user authentication, subscription management, video streaming, and a React admin panel that matches your existing frontend theme.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **MongoDB** (v5.0 or higher)
- **Git**
- **Stripe Account** (for payments)
- **Cloudinary Account** (for video/image storage)
- **Email Provider** (Gmail or similar for notifications)

## 🗂️ Project Structure

```
lil-d's-playhouse---streaming-platform/
├── backend/                     # Backend API and Admin Panel
│   ├── src/
│   │   ├── config/              # Database and configuration
│   │   ├── controllers/         # Route handlers
│   │   ├── middleware/          # Auth, validation, upload middleware
│   │   ├── models/             # MongoDB models/schemas
│   │   ├── routes/             # API routes
│   │   ├── services/           # External service integrations
│   │   └── utils/              # Helper functions
│   ├── admin/                  # React admin panel
│   │   ├── src/
│   │   │   ├── components/    # React components
│   │   │   ├── contexts/      # React contexts
│   │   │   ├── pages/         # Admin pages
│   │   │   └── index.js       # Admin entry point
│   │   └── public/            # Static files
│   ├── package.json
│   ├── server.js              # Backend server entry point
│   └── .env.example          # Environment variables template
└── (your existing frontend)   # Your current React frontend
```

## 🛠️ Setup Instructions

### 1. Environment Configuration

Copy the environment template and configure your variables:

```bash
cd backend
cp .env.example .env
```

Edit the `.env` file with your actual values:

```env
# Environment
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/lild-playhouse

# JWT Secrets (Generate secure random strings)
JWT_ACCESS_SECRET=your-super-secret-jwt-access-key-here
JWT_REFRESH_SECRET=your-super-secret-jwt-refresh-key-here
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key-here
STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key-here
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret-here

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# URLs
FRONTEND_URL=http://localhost:3000

# Admin JWT
ADMIN_JWT_SECRET=your-super-secret-admin-jwt-key-here
```

### 2. Database Setup

Start your MongoDB service and create the database:

```bash
# Start MongoDB (if not already running)
sudo systemctl start mongod

# Create database and indexes (will be created automatically)
```

### 3. Install Dependencies

```bash
cd backend
npm install
```

### 4. Stripe Setup

1. **Create a Stripe Account**: Sign up at [stripe.com](https://stripe.com)
2. **Get API Keys**: Go to Dashboard → Developers → API keys
3. **Create Products**: 
   - Create subscription products with different pricing tiers
   - Note down the Product IDs and Price IDs
4. **Set up Webhooks**: 
   - Create webhook endpoint: `https://yourdomain.com/api/subscriptions/webhook`
   - Configure events: `customer.subscription.*`, `invoice.payment_*`

### 5. Cloudinary Setup

1. **Create Cloudinary Account**: Sign up at [cloudinary.com](https://cloudinary.com)
2. **Get API Credentials**: Dashboard → Account → Details
3. **Configure Upload Presets**: 
   - Video upload preset with streaming profiles
   - Image upload preset with auto-format and optimization

### 6. Email Setup (Optional)

For Gmail:
1. Enable 2-factor authentication
2. Generate an App Password
3. Use the App Password in `EMAIL_PASS`

### 7. Start the Backend Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

### 8. Admin Panel Setup

```bash
cd backend/admin
npm install
npm start
```

The admin panel will be available at `http://localhost:5000/admin`

### 9. Create Initial Admin User

Create your first admin user via the API:

```bash
curl -X POST http://localhost:5000/api/admin/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@lildplayhouse.com",
    "password": "YourSecurePassword123",
    "firstName": "Admin",
    "lastName": "User",
    "role": "super_admin",
    "permissions": ["user_management", "video_management", "series_management", "subscription_management", "analytics_view"]
  }'
```

## 🌐 API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /logout` - User logout
- `POST /forgot-password` - Password reset request
- `PATCH /reset-password/:token` - Password reset
- `GET /me` - Get current user profile

### Admin Authentication (`/api/admin/auth`)
- `POST /register` - Admin registration
- `POST /login` - Admin login
- `POST /logout` - Admin logout
- `GET /me` - Get current admin profile

### Videos (`/api/videos`)
- `GET /` - Get all videos (public)
- `GET /:id` - Get video details
- `GET /:id/stream` - Stream video (requires subscription)
- `GET /featured` - Get featured content

### Subscriptions (`/api/subscriptions`)
- `GET /pricing-plans` - Get available plans
- `POST /checkout-session` - Create Stripe checkout
- `POST /subscription` - Create subscription
- `PATCH /subscription/cancel` - Cancel subscription
- `GET /subscription` - Get current subscription

### Admin Management (`/api/admin`)
- `GET /dashboard/stats` - Dashboard analytics
- `GET /videos` - Manage videos
- `POST /videos` - Create video
- `PATCH /videos/:id/publish` - Publish video
- `GET /series` - Manage series
- `POST /series` - Create series
- `GET /users` - Manage users

### Upload (`/api/upload`)
- `POST /video` - Upload video file
- `POST /image` - Upload image file
- `GET /video/:publicId/stream` - Get streaming URL

### User Features (`/api/user`)
- `GET /watch-history` - Get watch history
- `GET /continue-watching` - Get continue watching
- `POST /reminders` - Create reminder
- `GET /reminders` - Get reminders
- `PATCH /profile` - Update profile

## 🔌 Frontend Integration

To connect your existing frontend with the new backend:

### 1. Update API Base URL

In your frontend's API client:

```javascript
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.com/api'
  : 'http://localhost:5000/api';
```

### 2. Authentication Integration

Replace your current auth logic with the new endpoints:

```javascript
// Login
const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const { data } = await response.json();
  localStorage.setItem('token', data.token);
  return data.user;
};

// Check subscription status
const checkSubscription = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const { data } = await response.json();
  return data.user.subscription?.status === 'active';
};
```

### 3. Video Streaming Integration

Update your video player to use the streaming endpoint:

```javascript
// Get video stream URL
const getVideoStream = async (videoId) => {
  const response = await fetch(`${API_BASE_URL}/videos/${videoId}/stream`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const { data } = await response.json();
  return data.videoUrl;
};
```

### 4. Subscription Flow Integration

```javascript
// Create checkout session
const subscribe = async (pricingPlanId) => {
  const response = await fetch(`${API_BASE_URL}/subscriptions/checkout-session`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      pricingPlanId,
      successUrl: `${window.location.origin}/subscription-success`,
      cancelUrl: `${window.location.origin}/subscription-cancelled`
    })
  });
  
  const { data } = await response.json();
  window.location.href = data.url;
};
```

## 📊 Admin Panel Features

The React admin panel includes:

- **Dashboard**: Analytics, recent activity, platform overview
- **Video Management**: Upload, edit, publish, delete videos
- **Series Management**: Create and manage video series
- **User Management**: View and manage user accounts
- **Subscription Management**: Monitor active subscriptions
- **Upload Interface**: Direct file upload to Cloudinary

Access the admin panel at `http://localhost:5000/admin`

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth with refresh tokens
- **Role-Based Access**: Admin permissions and user roles
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Comprehensive request validation
- **Helmet Security**: Security headers and CSP
- **CORS Protection**: Cross-origin resource sharing controls

## 🚀 Production Deployment

### 1. Environment Variables

Update `.env` for production:

```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://yourdomain.com
```

### 2. Database

- Use MongoDB Atlas or a production MongoDB instance
- Enable authentication and SSL
- Set up backups

### 3. Process Manager

Use PM2 for production:

```bash
npm install -g pm2
pm2 start server.js --name "lild-playhouse-api"
pm2 startup
pm2 save
```

### 4. SSL Certificate

Use Let's Encrypt or similar for HTTPS:

```bash
sudo certbot --nginx -d yourdomain.com
```

### 5. Webhook Configuration

- Update Stripe webhook URL to your production domain
- Test webhook endpoints with Stripe CLI

## 🛠️ Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string format
   - Verify network access

2. **Stripe Webhook Failures**
   - Verify webhook secret matches
   - Check webhook endpoint URL
   - Test with Stripe CLI

3. **Cloudinary Upload Failures**
   - Verify API credentials
   - Check upload limits
   - Ensure file format support

4. **CORS Errors**
   - Update FRONTEND_URL in .env
   - Verify CORS configuration
   - Check browser console for specific errors

### Logs

Check application logs:

```bash
# Development
npm run dev

# Production
pm2 logs lild-playhouse-api

# Specific log files
tail -f logs/combined.log
tail -f logs/error.log
```

## 📞 Support

For issues and questions:

1. Check the logs for specific error messages
2. Verify all environment variables are set correctly
3. Ensure all external services (MongoDB, Stripe, Cloudinary) are accessible
4. Review the API documentation for correct endpoint usage

## 🎯 Next Steps

1. **Test All Features**: Thoroughly test authentication, payments, and video streaming
2. **Set Up Monitoring**: Implement logging and monitoring in production
3. **Email Templates**: Customize email notifications and templates
4. **Analytics Dashboard**: Enhance admin analytics with more detailed metrics
5. **Mobile App**: Extend the backend to support mobile applications

---

Your complete streaming platform backend and admin panel is now ready! 🎉

The backend provides a scalable, secure foundation for your video streaming service with all the features you requested, plus a matching admin panel that seamlessly integrates with your existing frontend design.