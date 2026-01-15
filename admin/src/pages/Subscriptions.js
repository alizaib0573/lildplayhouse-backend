import React, { useState, useEffect } from 'react';
import { CreditCard, Search, Filter, TrendingUp, Users as UsersIcon, DollarSign, Calendar, Eye, Edit, RefreshCw } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [pricingPlans, setPricingPlans] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    fetchData();
  }, [search, status]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch subscriptions with filters
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);

      const [subscriptionsResponse, plansResponse] = await Promise.all([
        axios.get(`/api/admin/subscriptions?${params}`),
        axios.get('/api/admin/pricing-plans')
      ]);

      setSubscriptions(subscriptionsResponse.data.data.subscriptions || []);
      setPricingPlans(plansResponse.data.data.plans || []);
      
      // Calculate stats
      const activeSubs = subscriptions.filter(s => s.status === 'active').length;
      const canceledSubs = subscriptions.filter(s => s.status === 'canceled').length;
      const trialSubs = subscriptions.filter(s => s.status === 'trialing').length;
      const pastDueSubs = subscriptions.filter(s => s.status === 'past_due').length;
      
      const totalRevenue = subscriptions
        .filter(s => s.status === 'active')
        .reduce((total, sub) => {
          const plan = pricingPlans.find(p => p._id === sub.pricingPlan);
          return total + (plan?.price || 0);
        }, 0);

      setStats({
        total: subscriptions.length,
        active: activeSubs,
        canceled: canceledSubs,
        trial: trialSubs,
        pastDue: pastDueSubs,
        revenue: totalRevenue
      });

    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    if (!confirm('Are you sure you want to cancel this subscription?')) return;
    
    try {
      await axios.patch(`/api/admin/subscriptions/${subscriptionId}/cancel`);
      fetchData();
      toast.success('Subscription canceled successfully');
    } catch (error) {
      toast.error('Failed to cancel subscription');
    }
  };

  const handleReactivateSubscription = async (subscriptionId) => {
    try {
      await axios.patch(`/api/admin/subscriptions/${subscriptionId}/reactivate`);
      fetchData();
      toast.success('Subscription reactivated successfully');
    } catch (error) {
      toast.error('Failed to reactivate subscription');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      active: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
      canceled: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
      past_due: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
      trialing: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
      unpaid: { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30' }
    };
    return colors[status] || colors.unpaid;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Subscriptions</h1>
          <p className="text-gray-400">Manage user subscriptions and billing</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/10 rounded-xl">
                <CreditCard className="w-6 h-6 text-green-500" />
              </div>
              <div className="flex items-center gap-1 text-sm text-green-500">
                <TrendingUp className="w-4 h-4" />
                12%
              </div>
            </div>
            <h3 className="text-2xl font-black text-white mb-1">{stats.total}</h3>
            <p className="text-gray-400 text-sm">Total Subscriptions</p>
          </div>

          <div className="card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div className="flex items-center gap-1 text-sm text-blue-500">
                <TrendingUp className="w-4 h-4" />
                8%
              </div>
            </div>
            <h3 className="text-2xl font-black text-white mb-1">{stats.active}</h3>
            <p className="text-gray-400 text-sm">Active Subscriptions</p>
          </div>

          <div className="card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-xl">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div className="flex items-center gap-1 text-sm text-primary">
                <TrendingUp className="w-4 h-4" />
                25%
              </div>
            </div>
            <h3 className="text-2xl font-black text-white mb-1">
              ${stats.revenue.toFixed(2)}
            </h3>
            <p className="text-gray-400 text-sm">Monthly Revenue</p>
          </div>

          <div className="card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-500/10 rounded-xl">
                <Calendar className="w-6 h-6 text-yellow-500" />
              </div>
              <div className="flex items-center gap-1 text-sm text-yellow-500">
                <TrendingUp className="w-4 h-4 rotate-180" />
                5%
              </div>
            </div>
            <h3 className="text-2xl font-black text-white mb-1">{stats.canceled}</h3>
            <p className="text-gray-400 text-sm">Canceled</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search subscriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 w-full input-field"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2 input-field"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="canceled">Canceled</option>
          <option value="past_due">Past Due</option>
          <option value="trialing">Trial</option>
        </select>
      </div>

      {/* Subscriptions Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-4 font-medium text-gray-400">Customer</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Plan</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Status</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Amount</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Period</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Next Payment</th>
                <th className="text-right py-4 px-4 font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((subscription) => {
                const plan = pricingPlans.find(p => p._id === subscription.pricingPlan);
                const statusColor = getStatusColor(subscription.status);
                
                return (
                  <tr key={subscription._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                          <span className="text-primary font-bold text-lg">
                            {subscription.user?.firstName?.[0]}{subscription.user?.lastName?.[0]}
                          </span>
                        </div>
                        <div>
                          <p className="text-white font-medium">
                            {subscription.user?.firstName} {subscription.user?.lastName}
                          </p>
                          <p className="text-gray-400 text-sm">{subscription.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-white font-medium">{plan?.name || 'Unknown Plan'}</p>
                        <p className="text-gray-400 text-sm">{plan?.billingInterval}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColor.bg} ${statusColor.text} ${statusColor.border}`}>
                        {subscription.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-white font-medium">
                        ${plan?.price || '0.00'}
                      </div>
                      <p className="text-gray-400 text-sm">{plan?.currency || 'USD'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-gray-300">
                        {formatDate(subscription.currentPeriodStart)} - {formatDate(subscription.currentPeriodEnd)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-gray-300">
                        {subscription.cancelAtPeriodEnd ? 'Will cancel' : formatDate(subscription.currentPeriodEnd)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-gray-400" />
                        </button>
                        
                        {subscription.status === 'active' && !subscription.cancelAtPeriodEnd && (
                          <button
                            onClick={() => handleCancelSubscription(subscription._id)}
                            className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                          >
                            <RefreshCw className="w-4 h-4 text-red-400" />
                          </button>
                        )}
                        
                        {subscription.status === 'canceled' && (
                          <button
                            onClick={() => handleReactivateSubscription(subscription._id)}
                            className="p-2 rounded-lg hover:bg-green-500/10 transition-colors"
                          >
                            <RefreshCw className="w-4 h-4 text-green-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {subscriptions.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">No subscriptions found</p>
            </div>
          )}
        </div>
      </div>

      {/* Pricing Plans Management */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-black text-white">Pricing Plans</h3>
          <button className="btn-primary">
            Add Plan
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pricingPlans.map((plan) => (
            <div key={plan._id} className="card-hover p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xl font-bold text-white">{plan.name}</h4>
                {plan.isPopular && (
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-primary/20 text-primary border border-primary/30">
                    Popular
                  </span>
                )}
              </div>
              
              <div className="mb-4">
                <span className="text-3xl font-black text-white">
                  ${plan.price}
                </span>
                <span className="text-gray-400">/{plan.billingInterval}</span>
              </div>
              
              <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
              
              <div className="space-y-2">
                {plan.features?.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-gray-300">
                    <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
                    {feature}
                  </div>
                ))}
              </div>
              
              <div className="flex items-center gap-4 mt-6 pt-4 border-t border-white/10">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  plan.isActive 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                }`}>
                  {plan.isActive ? 'Active' : 'Inactive'}
                </span>
                <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <Edit className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;