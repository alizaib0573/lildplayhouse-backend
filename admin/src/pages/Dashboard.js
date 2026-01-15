import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, Video as VideoIcon, Film, CreditCard, TrendingUp, Activity } from 'lucide-react';
import axios from 'axios';

const StatCard = ({ title, value, icon: Icon, trend, color = 'primary' }) => {
  const colorClasses = {
    primary: 'text-primary',
    green: 'text-green-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500'
  };

  return (
    <div className="card-hover">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 bg-${color}/10 rounded-xl`}>
          <Icon className={`w-6 h-6 ${colorClasses[color]}`} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${
            trend > 0 ? 'text-green-500' : 'text-red-500'
          }`}>
            <TrendingUp className={`w-4 h-4 ${trend < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <h3 className="text-2xl font-black text-white mb-1">{value.toLocaleString()}</h3>
      <p className="text-gray-400 text-sm">{title}</p>
    </div>
  );
};

const RecentActivity = ({ activities }) => {
  return (
    <div className="card">
      <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5 text-primary" />
        Recent Activity
      </h3>
      <div className="space-y-4">
        {activities?.map((activity, index) => (
          <div key={index} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-primary text-sm">
                {activity.type === 'video' ? 'video_library' : 
                 activity.type === 'user' ? 'person_add' : 'payments'}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium">{activity.title}</p>
              <p className="text-gray-400 text-xs">{activity.description}</p>
              <p className="text-gray-500 text-xs mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">Failed to load dashboard data</p>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.stats.totalUsers,
      icon: UsersIcon,
      trend: 12,
      color: 'blue'
    },
    {
      title: 'Active Users',
      value: stats.stats.activeUsers,
      icon: UsersIcon,
      trend: 8,
      color: 'green'
    },
    {
      title: 'Total Videos',
      value: stats.stats.totalVideos,
      icon: VideoIcon,
      trend: 15,
      color: 'purple'
    },
    {
      title: 'Active Subscriptions',
      value: stats.stats.activeSubscriptions,
      icon: CreditCard,
      trend: 25,
      color: 'primary'
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back! Here's what's happening on your platform.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Content and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Videos */}
        <div className="card">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <VideoIcon className="w-5 h-5 text-primary" />
            Recent Videos
          </h3>
          <div className="space-y-3">
            {stats.recent?.videos?.slice(0, 5).map((video) => (
              <div key={video._id} className="flex items-center gap-3 pb-3 border-b border-white/5 last:border-0">
                <img 
                  src={video.thumbnailUrl || '/placeholder.jpg'} 
                  alt={video.title}
                  className="w-16 h-10 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="text-white text-sm font-medium truncate">{video.title}</p>
                  <p className="text-gray-400 text-xs">{video.series?.title || 'Standalone'}</p>
                </div>
                <div className="text-right">
                  <p className="text-white text-xs font-medium">{video.viewCount} views</p>
                  <p className="text-gray-500 text-xs">{video.duration}s</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <RecentActivity activities={[
          {
            type: 'user',
            title: 'New user registration',
            description: 'John Doe joined the platform',
            time: '2 minutes ago'
          },
          {
            type: 'video',
            title: 'Video published',
            description: 'Episode 5 - Season 2',
            time: '1 hour ago'
          },
          {
            type: 'subscription',
            title: 'New subscription',
            description: 'Premium plan purchased',
            time: '3 hours ago'
          }
        ]} />
      </div>

      {/* Series Overview */}
      <div className="card">
        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <Film className="w-5 h-5 text-primary" />
          Platform Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-black text-primary mb-1">
              {stats.stats.totalSeries}
            </div>
            <p className="text-gray-400 text-sm">Total Series</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-black text-primary mb-1">
              {stats.stats.publishedVideos}
            </div>
            <p className="text-gray-400 text-sm">Published Videos</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-black text-primary mb-1">
              {stats.stats.activeUsers}
            </div>
            <p className="text-gray-400 text-sm">Active Users</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;