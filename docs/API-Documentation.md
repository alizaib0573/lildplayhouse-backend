# Lil D's Playhouse API Documentation

## 📚 API Overview

This document provides comprehensive API documentation for the Lil D's Playhouse streaming platform backend. The API is RESTful and uses JSON for data exchange.

## 🔗 Base URL

- **Development**: `http://localhost:5000/api`
- **Production**: `https://your-domain.com/api`

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

**Tokens**:
- **Access Token**: 15 minutes expiry
- **Refresh Token**: 7 days expiry

## 📋 Response Format

All API responses follow this structure:

```json
{
  "status": "success|fail|error",
  "message": "Optional message",
  "data": {
    // Response data
  },
  "results": 10, // For paginated responses
  "page": 1,
  "totalPages": 5
}
```

## 🚨 Error Handling

Error responses include:

```json
{
  "status": "error",
  "message": "Error description",
  "error": "Detailed error info (development only)"
}
```

**Status Codes**:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

---

## 🔑 Authentication Endpoints

### User Registration

```http
POST /auth/register
```

**Body**:
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response**:
```json
{
  "status": "success",
  "message": "User registered successfully",
  "token": "jwt-access-token",
  "refreshToken": "jwt-refresh-token",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

### User Login

```http
POST /auth/login
```

**Body**:
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

### Password Reset

```http
POST /auth/forgot-password
```

**Body**:
```json
{
  "email": "user@example.com"
}
```

### Reset Password

```http
PATCH /auth/reset-password/:token
```

**Body**:
```json
{
  "password": "NewPassword123!"
}
```

### Get Current User

```http
GET /auth/me
Authorization: Bearer <token>
```

### Update Password

```http
PATCH /auth/update-password
Authorization: Bearer <token>
```

**Body**:
```json
{
  "currentPassword": "CurrentPassword123!",
  "newPassword": "NewPassword123!"
}
```

---

## 👑 Admin Authentication

### Admin Registration

```http
POST /admin/auth/register
```

**Body**:
```json
{
  "email": "admin@example.com",
  "password": "AdminPassword123!",
  "firstName": "Admin",
  "lastName": "User",
  "role": "admin",
  "permissions": ["user_management", "video_management"]
}
```

### Admin Login

```http
POST /admin/auth/login
```

**Body**:
```json
{
  "email": "admin@example.com",
  "password": "AdminPassword123!"
}
```

---

## 🎥 Video Endpoints

### Get Videos

```http
GET /videos?page=1&limit=20&category=episode&search=keyword&series=seriesId
```

**Query Parameters**:
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `category` (string): Video category filter
- `search` (string): Search in title and description
- `series` (string): Filter by series ID

**Response**:
```json
{
  "status": "success",
  "results": 20,
  "total": 100,
  "page": 1,
  "totalPages": 5,
  "data": {
    "videos": [
      {
        "id": "video_id",
        "title": "Video Title",
        "description": "Video description",
        "thumbnailUrl": "https://example.com/thumb.jpg",
        "duration": 1800,
        "viewCount": 1000,
        "isPublished": true,
        "publishedAt": "2024-01-01T00:00:00.000Z",
        "series": {
          "id": "series_id",
          "title": "Series Title"
        }
      }
    ]
  }
}
```

### Get Video Details

```http
GET /videos/:id
```

### Stream Video (Subscription Required)

```http
GET /videos/:id/stream?quality=1080p
Authorization: Bearer <token>
```

**Query Parameters**:
- `quality` (string): Video quality (auto, 720p, 1080p, 4K)

---

## 📺 Series Endpoints

### Get Series

```http
GET /series?page=1&limit=20&status=ongoing&featured=true
```

### Get Series Details

```http
GET /series/:id
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "series": {
      "id": "series_id",
      "title": "Series Title",
      "description": "Series description",
      "thumbnailUrl": "https://example.com/series-thumb.jpg",
      "totalEpisodes": 10,
      "totalSeasons": 2,
      "status": "ongoing"
    },
    "videos": [
      {
        "id": "video_id",
        "title": "Episode 1",
        "seasonNumber": 1,
        "episodeNumber": 1
      }
    ]
  }
}
```

### Get Featured Content

```http
GET /videos/featured?limit=10
```

---

## 💳 Subscription Endpoints

### Get Pricing Plans

```http
GET /subscriptions/pricing-plans
```

**Response**:
```json
{
  "status": "success",
  "results": 3,
  "data": {
    "plans": [
      {
        "id": "plan_id",
        "name": "Premium",
        "description": "Full access to all content",
        "price": 9.99,
        "currency": "USD",
        "billingInterval": "month",
        "features": ["HD Streaming", "Unlimited Downloads"],
        "maxVideoQuality": "1080p",
        "isPopular": true
      }
    ]
  }
}
```

### Create Checkout Session

```http
POST /subscriptions/checkout-session
Authorization: Bearer <token>
```

**Body**:
```json
{
  "pricingPlanId": "plan_id",
  "successUrl": "https://yourapp.com/success",
  "cancelUrl": "https://yourapp.com/cancel"
}
```

### Get Current Subscription

```http
GET /subscriptions/subscription
Authorization: Bearer <token>
```

### Cancel Subscription

```http
PATCH /subscriptions/subscription/cancel
Authorization: Bearer <token>
```

### Get Payment History

```http
GET /subscriptions/payment-history?page=1&limit=10
Authorization: Bearer <token>
```

---

## 🛠️ Admin Endpoints

### Dashboard Stats

```http
GET /admin/dashboard/stats
Authorization: Bearer <admin-token>
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "stats": {
      "totalUsers": 1000,
      "activeUsers": 850,
      "totalVideos": 200,
      "publishedVideos": 180,
      "totalSeries": 25,
      "activeSubscriptions": 300
    },
    "recent": {
      "users": [...],
      "videos": [...],
      "topVideos": [...]
    },
    "subscriptionStats": [
      { "_id": "active", "count": 300 },
      { "_id": "canceled", "count": 50 }
    ]
  }
}
```

### Video Management

```http
GET /admin/videos?page=1&status=published
Authorization: Bearer <admin-token>
```

```http
POST /admin/videos
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Body**:
```json
{
  "title": "Video Title",
  "description": "Video description",
  "videoUrl": "https://cloudinary.com/video.mp4",
  "thumbnailUrl": "https://cloudinary.com/thumb.jpg",
  "duration": 1800,
  "category": "episode",
  "seriesId": "series_id"
}
```

```http
PATCH /admin/videos/:id/publish
Authorization: Bearer <admin-token>
```

```http
DELETE /admin/videos/:id
Authorization: Bearer <admin-token>
```

### Series Management

```http
GET /admin/series
Authorization: Bearer <admin-token>
```

```http
POST /admin/series
Authorization: Bearer <admin-token>
```

**Body**:
```json
{
  "title": "Series Title",
  "description": "Series description",
  "thumbnailUrl": "https://cloudinary.com/series-thumb.jpg",
  "status": "ongoing"
}
```

### User Management

```http
GET /admin/users?page=1&status=active
Authorization: Bearer <admin-token>
```

```http
PATCH /admin/users/:id/status
Authorization: Bearer <admin-token>
```

**Body**:
```json
{
  "isActive": false
}
```

---

## 📤 Upload Endpoints

### Upload Video

```http
POST /upload/admin/video
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data
```

**Form Data**:
- `video` (file): Video file (max 500MB)

**Response**:
```json
{
  "status": "success",
  "data": {
    "videoUrl": "https://cloudinary.com/video.mp4",
    "publicId": "playhouse/video_123",
    "duration": 1800,
    "size": 50000000
  }
}
```

### Upload Image

```http
POST /upload/admin/image
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data
```

**Form Data**:
- `image` (file): Image file (max 10MB)

### Get Stream URL

```http
GET /upload/video/:publicId/stream?quality=1080p
Authorization: Bearer <token>
```

---

## 👤 User Features

### Watch History

```http
GET /user/watch-history?page=1&limit=20
Authorization: Bearer <token>
```

```http
GET /user/continue-watching?limit=10
Authorization: Bearer <token>
```

```http
PATCH /user/videos/:videoId/watch-progress
Authorization: Bearer <token>
```

**Body**:
```json
{
  "watchedDuration": 900,
  "currentTime": 900
}
```

### Reminders

```http
POST /user/reminders
Authorization: Bearer <token>
```

**Body**:
```json
{
  "videoId": "video_id",
  "reminderTime": "2024-01-15T20:00:00.000Z",
  "type": "video_release",
  "message": "New episode available!"
}
```

```http
GET /user/reminders?includePast=false
Authorization: Bearer <token>
```

### Profile Management

```http
PATCH /user/profile
Authorization: Bearer <token>
```

**Body**:
```json
{
  "firstName": "John",
  "lastName": "Doe"
}
```

```http
PATCH /user/password
Authorization: Bearer <token>
```

**Body**:
```json
{
  "currentPassword": "CurrentPassword123!",
  "newPassword": "NewPassword123!"
}
```

---

## 🔒 Rate Limiting

API endpoints are rate-limited:

- **General**: 100 requests per 15 minutes per IP
- **Authentication**: 5 requests per 15 minutes per IP

Rate limit headers are included in responses:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

---

## 🌐 Webhooks

### Stripe Webhooks

**Endpoint**: `POST /subscriptions/webhook`

**Events**:
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

**Verification**: Webhooks are verified using Stripe's signature.

---

## 📝 Data Models

### User Model

```json
{
  "id": "user_id",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "isActive": true,
  "subscription": "subscription_id",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "lastLogin": "2024-01-01T12:00:00.000Z"
}
```

### Video Model

```json
{
  "id": "video_id",
  "title": "Video Title",
  "description": "Video description",
  "videoUrl": "https://cloudinary.com/video.mp4",
  "thumbnailUrl": "https://cloudinary.com/thumb.jpg",
  "duration": 1800,
  "series": "series_id",
  "episodeNumber": 1,
  "seasonNumber": 1,
  "isPublished": true,
  "publishedAt": "2024-01-01T00:00:00.000Z",
  "viewCount": 1000,
  "category": "episode",
  "quality": "1080p",
  "isActive": true,
  "addedBy": "admin_id"
}
```

### Subscription Model

```json
{
  "id": "subscription_id",
  "user": "user_id",
  "pricingPlan": "plan_id",
  "status": "active",
  "stripeSubscriptionId": "sub_123",
  "currentPeriodStart": "2024-01-01T00:00:00.000Z",
  "currentPeriodEnd": "2024-02-01T00:00:00.000Z",
  "cancelAtPeriodEnd": false,
  "isActive": true
}
```

---

## 🔧 SDK Examples

### JavaScript/Node.js

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

class PlayhouseAPI {
  constructor(token) {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  // Authentication
  async login(email, password) {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email, password
    });
    return response.data;
  }

  // Videos
  async getVideos(params = {}) {
    const response = await this.client.get('/videos', { params });
    return response.data;
  }

  async streamVideo(videoId, quality = 'auto') {
    const response = await this.client.get(`/videos/${videoId}/stream`, {
      params: { quality }
    });
    return response.data;
  }

  // Subscriptions
  async getPricingPlans() {
    const response = await axios.get(`${API_BASE_URL}/subscriptions/pricing-plans`);
    return response.data;
  }

  async createCheckoutSession(pricingPlanId, successUrl, cancelUrl) {
    const response = await this.client.post('/subscriptions/checkout-session', {
      pricingPlanId, successUrl, cancelUrl
    });
    return response.data;
  }
}
```

### React Hook Example

```javascript
import { useState, useEffect } from 'react';
import axios from 'axios';

const useVideos = (params = {}) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/videos', { params });
        setVideos(response.data.data.videos);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [JSON.stringify(params)]);

  return { videos, loading, error };
};
```

---

## 🚀 Getting Started

1. **Clone the repository**
2. **Set up environment variables** (see setup guide)
3. **Install dependencies**: `npm install`
4. **Start the server**: `npm run dev`
5. **Test endpoints**: Use the examples above or tools like Postman

## 📞 Support

For API support:

- Check the response messages for specific errors
- Verify your authentication tokens
- Ensure all required fields are included in requests
- Review rate limiting headers if receiving 429 errors

---

This API provides a complete foundation for your video streaming platform with all the features you requested. The documentation covers all endpoints and includes examples for easy integration.