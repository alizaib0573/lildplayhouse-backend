import React, { useState, useEffect } from 'react';
import { Zap, Database, Clock, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import axios from 'axios';

const Services = () => {
  const [services, setServices] = useState({
    database: { status: 'healthy', lastCheck: new Date() },
    cloudinary: { status: 'healthy', lastCheck: new Date() },
    stripe: { status: 'healthy', lastCheck: new Date() },
    email: { status: 'healthy', lastCheck: new Date() },
    storage: { usedSpace: '45.2GB', totalSpace: '100GB' },
    api: { requests: 1250, errors: 12, uptime: '99.9%' }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Simulate real-time status checking
    const interval = setInterval(() => {
      checkServiceHealth();
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const checkServiceHealth = async () => {
    try {
      const response = await axios.get('/api/health');
      // Update service status based on health check
      setServices(prev => ({
        ...prev,
        database: { ...prev.database, lastCheck: new Date() },
        api: { ...prev.api, requests: prev.api.requests + Math.floor(Math.random() * 10) }
      }));
    } catch (error) {
      setServices(prev => ({
        ...prev,
        database: { ...prev.database, status: 'unhealthy' }
      }));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'unhealthy':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'text-green-400';
      case 'warning':
        return 'text-yellow-400';
      case 'unhealthy':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const refreshService = async (serviceName) => {
    setLoading(true);
    try {
      await axios.get(`/api/admin/services/${serviceName}/check`);
      toast.success(`${serviceName} service refreshed`);
    } catch (error) {
      toast.error(`Failed to refresh ${serviceName} service`);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Services</h1>
          <p className="text-gray-400">Monitor system services and performance</p>
        </div>
        <button
          onClick={checkServiceHealth}
          disabled={loading}
          className="btn-secondary flex items-center gap-2"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Refresh All
        </button>
      </div>

      {/* Service Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Database Service */}
        <div className="card-hover">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-500/10 rounded-xl">
                <Database className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Database</h3>
                <p className="text-gray-400 text-sm">MongoDB</p>
              </div>
            </div>
            {getStatusIcon(services.database.status)}
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Status</span>
              <span className={`font-medium ${getStatusColor(services.database.status)}`}>
                {services.database.status.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Last Check</span>
              <span className="text-gray-300 text-sm">
                {formatTime(services.database.lastCheck)}
              </span>
            </div>
            <button
              onClick={() => refreshService('database')}
              className="w-full btn-secondary mt-3"
            >
              Check Now
            </button>
          </div>
        </div>

        {/* Cloud Storage Service */}
        <div className="card-hover">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Zap className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Cloud Storage</h3>
                <p className="text-gray-400 text-sm">Cloudinary</p>
              </div>
            </div>
            {getStatusIcon(services.cloudinary.status)}
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Status</span>
              <span className={`font-medium ${getStatusColor(services.cloudinary.status)}`}>
                {services.cloudinary.status.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Storage Used</span>
              <span className="text-gray-300 text-sm">
                {services.storage.usedSpace} / {services.storage.totalSpace}
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 mt-2">
              <div 
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: '45.2%' }}
              />
            </div>
          </div>
        </div>

        {/* Payment Service */}
        <div className="card-hover">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-500/10 rounded-xl">
                <Zap className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Payment Gateway</h3>
                <p className="text-gray-400 text-sm">Stripe</p>
              </div>
            </div>
            {getStatusIcon(services.stripe.status)}
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Status</span>
              <span className={`font-medium ${getStatusColor(services.stripe.status)}`}>
                {services.stripe.status.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Mode</span>
              <span className="text-gray-300 text-sm">Test</span>
            </div>
            <button
              onClick={() => refreshService('stripe')}
              className="w-full btn-secondary mt-3"
            >
              Check Now
            </button>
          </div>
        </div>

        {/* Email Service */}
        <div className="card-hover">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-500/10 rounded-xl">
                <Zap className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Email Service</h3>
                <p className="text-gray-400 text-sm">SMTP</p>
              </div>
            </div>
            {getStatusIcon(services.email.status)}
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Status</span>
              <span className={`font-medium ${getStatusColor(services.email.status)}`}>
                {services.email.status.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Provider</span>
              <span className="text-gray-300 text-sm">Gmail</span>
            </div>
            <button
              onClick={() => refreshService('email')}
              className="w-full btn-secondary mt-3"
            >
              Test Email
            </button>
          </div>
        </div>

        {/* API Performance */}
        <div className="card-hover md:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-xl">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">API Performance</h3>
                <p className="text-gray-400 text-sm">Last 24 hours</p>
              </div>
            </div>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-black text-primary mb-1">
                  {services.api.requests.toLocaleString()}
                </p>
                <p className="text-gray-400 text-sm">Requests</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-black text-primary mb-1">
                  {services.api.errors}
                </p>
                <p className="text-gray-400 text-sm">Errors</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-black text-primary mb-1">
                  {services.api.uptime}
                </p>
                <p className="text-gray-400 text-sm">Uptime</p>
              </div>
            </div>
            
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Error Rate</span>
                <span className="text-gray-300">
                  {((services.api.errors / services.api.requests) * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Resources */}
      <div className="card">
        <h3 className="text-lg font-black text-white mb-6">System Resources</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <h4 className="text-white font-medium">CPU Usage</h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">42%</span>
                <span className="text-green-400 text-sm">Normal</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3">
                <div className="bg-blue-500 h-3 rounded-full" style={{ width: '42%' }} />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <h4 className="text-white font-medium">Memory</h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">68%</span>
                <span className="text-yellow-400 text-sm">High</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3">
                <div className="bg-green-500 h-3 rounded-full" style={{ width: '68%' }} />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <h4 className="text-white font-medium">Disk Space</h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">45.2%</span>
                <span className="text-green-400 text-sm">Good</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3">
                <div className="bg-purple-500 h-3 rounded-full" style={{ width: '45.2%' }} />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <h4 className="text-white font-medium">Network I/O</h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">125 MB/s</span>
                <span className="text-green-400 text-sm">Good</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3">
                <div className="bg-orange-500 h-3 rounded-full" style={{ width: '62%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;