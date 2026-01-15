import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, Search, Filter, Eye, Edit, Ban, Check, Mail, Calendar, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [search, status]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);

      const response = await axios.get(`/api/admin/users?${params}`);
      setUsers(response.data.data.users);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      await axios.patch(`/api/admin/users/${userId}/status`, {
        isActive: !currentStatus
      });
      fetchUsers();
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSubscriptionStatus = (subscription) => {
    if (!subscription) return { text: 'No Subscription', color: 'gray' };
    
    const statusColors = {
      active: { text: 'Active', color: 'green' },
      canceled: { text: 'Canceled', color: 'red' },
      past_due: { text: 'Past Due', color: 'yellow' },
      trialing: { text: 'Trial', color: 'blue' }
    };
    
    return statusColors[subscription.status] || { text: subscription.status, color: 'gray' };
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
          <h1 className="text-3xl font-black text-white mb-2">Users</h1>
          <p className="text-gray-400">Manage user accounts and subscriptions</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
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
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-4 font-medium text-gray-400">User</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Email</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Subscription</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Joined</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Last Login</th>
                <th className="text-left py-4 px-4 font-medium text-gray-400">Status</th>
                <th className="text-right py-4 px-4 font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const subscriptionStatus = getSubscriptionStatus(user.subscription);
                
                return (
                  <tr key={user._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                          <span className="text-primary font-bold text-lg">
                            {user.firstName?.[0]}{user.lastName?.[0]}
                          </span>
                        </div>
                        <div>
                          <p className="text-white font-medium">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-gray-400 text-sm">ID: {user._id.slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">{user.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {user.subscription ? (
                        <div className="space-y-1">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            subscriptionStatus.color === 'green' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                            subscriptionStatus.color === 'red' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                            subscriptionStatus.color === 'yellow' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                            subscriptionStatus.color === 'blue' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                          }`}>
                            {subscriptionStatus.text}
                          </span>
                          {user.subscription.pricingPlan && (
                            <p className="text-xs text-gray-400">
                              {user.subscription.pricingPlan.name}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">No subscription</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Calendar className="w-4 h-4" />
                        {formatDate(user.createdAt)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-gray-300">
                        {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.isActive 
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={() => handleStatusToggle(user._id, user.isActive)}
                          className={`p-2 rounded-lg hover:bg-white/10 transition-colors ${
                            user.isActive ? 'hover:bg-red-500/10' : 'hover:bg-green-500/10'
                          }`}
                        >
                          {user.isActive ? (
                            <Ban className="w-4 h-4 text-red-400" />
                          ) : (
                            <Check className="w-4 h-4 text-green-400" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {users.length === 0 && (
            <div className="text-center py-12">
              <UsersIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">No users found</p>
            </div>
          )}
        </div>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white">User Details</h2>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              {/* User Info */}
              <div className="flex items-center gap-4 pb-6 border-b border-white/10">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-primary font-bold text-2xl">
                    {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <p className="text-gray-400">{selectedUser.email}</p>
                </div>
              </div>

              {/* Account Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Account Status</p>
                  <p className="text-white font-medium">
                    {selectedUser.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Member Since</p>
                  <p className="text-white font-medium">
                    {formatDate(selectedUser.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Last Login</p>
                  <p className="text-white font-medium">
                    {selectedUser.lastLogin ? formatDate(selectedUser.lastLogin) : 'Never'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">User ID</p>
                  <p className="text-white font-mono text-sm">
                    {selectedUser._id}
                  </p>
                </div>
              </div>

              {/* Subscription Details */}
              {selectedUser.subscription && (
                <div className="pb-6 border-b border-white/10">
                  <h4 className="text-lg font-bold text-white mb-4">Subscription</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Plan</p>
                      <p className="text-white font-medium">
                        {selectedUser.subscription.pricingPlan?.name || 'Unknown'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Status</p>
                      <p className="text-white font-medium">
                        {selectedUser.subscription.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Current Period</p>
                      <p className="text-white font-medium">
                        {formatDate(selectedUser.subscription.currentPeriodStart)} - {formatDate(selectedUser.subscription.currentPeriodEnd)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Auto-Renew</p>
                      <p className="text-white font-medium">
                        {selectedUser.subscription.cancelAtPeriodEnd ? 'No' : 'Yes'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Activity Stats */}
              <div>
                <h4 className="text-lg font-bold text-white mb-4">Activity</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary mb-1">
                      {selectedUser.watchHistory?.length || 0}
                    </p>
                    <p className="text-gray-400 text-sm">Videos Watched</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary mb-1">
                      {selectedUser.reminders?.length || 0}
                    </p>
                    <p className="text-gray-400 text-sm">Reminders Set</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary mb-1">
                      {selectedUser.subscription ? 'Active' : 'None'}
                    </p>
                    <p className="text-gray-400 text-sm">Subscription</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-6 border-t border-white/10">
              <button
                onClick={() => setSelectedUser(null)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;