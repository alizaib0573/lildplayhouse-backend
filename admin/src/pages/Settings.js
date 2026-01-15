import React, { useState, useEffect } from 'react';
import { Settings, Database, Shield, Bell, CreditCard, Palette, Globe, Save, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    general: {
      siteName: "Lil D's Playhouse",
      siteDescription: "Premium video streaming platform",
      contactEmail: "support@lildplayhouse.com",
      maxVideoSize: 500,
      maxImageSize: 10
    },
    security: {
      jwtAccessExpire: '15m',
      jwtRefreshExpire: '7d',
      rateLimitEnabled: true,
      rateLimitWindow: 15,
      rateLimitMax: 100
    },
    notifications: {
      emailEnabled: true,
      welcomeEmail: true,
      subscriptionEmail: true,
      paymentEmail: true,
      reminderEmail: true
    },
    payments: {
      stripeEnabled: true,
      testMode: true,
      currency: 'USD',
      taxEnabled: false,
      taxRate: 0
    },
    appearance: {
      primaryColor: '#e60a15',
      darkMode: true,
      customCSS: ''
    },
    storage: {
      cloudinaryEnabled: true,
      cloudinaryFolder: 'playhouse',
      videoQuality: '1080p',
      imageOptimization: true
    }
  });

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'storage', label: 'Storage', icon: Database }
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      await axios.post('/api/admin/settings', settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (category, field, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Site Name
          </label>
          <input
            type="text"
            className="input-field"
            value={settings.general.siteName}
            onChange={(e) => updateSetting('general', 'siteName', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Contact Email
          </label>
          <input
            type="email"
            className="input-field"
            value={settings.general.contactEmail}
            onChange={(e) => updateSetting('general', 'contactEmail', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Site Description
        </label>
        <textarea
          className="input-field min-h-[100px] resize-none"
          value={settings.general.siteDescription}
          onChange={(e) => updateSetting('general', 'siteDescription', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Max Video Size (MB)
          </label>
          <input
            type="number"
            className="input-field"
            value={settings.general.maxVideoSize}
            onChange={(e) => updateSetting('general', 'maxVideoSize', parseInt(e.target.value))}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Max Image Size (MB)
          </label>
          <input
            type="number"
            className="input-field"
            value={settings.general.maxImageSize}
            onChange={(e) => updateSetting('general', 'maxImageSize', parseInt(e.target.value))}
          />
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            JWT Access Token Expiry
          </label>
          <select
            className="input-field"
            value={settings.security.jwtAccessExpire}
            onChange={(e) => updateSetting('security', 'jwtAccessExpire', e.target.value)}
          >
            <option value="5m">5 minutes</option>
            <option value="15m">15 minutes</option>
            <option value="30m">30 minutes</option>
            <option value="1h">1 hour</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            JWT Refresh Token Expiry
          </label>
          <select
            className="input-field"
            value={settings.security.jwtRefreshExpire}
            onChange={(e) => updateSetting('security', 'jwtRefreshExpire', e.target.value)}
          >
            <option value="7d">7 days</option>
            <option value="30d">30 days</option>
            <option value="90d">90 days</option>
          </select>
        </div>
      </div>

      <div className="card-hover p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-white font-medium">Rate Limiting</h4>
            <p className="text-gray-400 text-sm">Enable rate limiting for API endpoints</p>
          </div>
          <button
            onClick={() => updateSetting('security', 'rateLimitEnabled', !settings.security.rateLimitEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.security.rateLimitEnabled ? 'bg-primary' : 'bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.security.rateLimitEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {settings.security.rateLimitEnabled && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Rate Limit Window (minutes)
            </label>
            <input
              type="number"
              className="input-field"
              value={settings.security.rateLimitWindow}
              onChange={(e) => updateSetting('security', 'rateLimitWindow', parseInt(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Max Requests per Window
            </label>
            <input
              type="number"
              className="input-field"
              value={settings.security.rateLimitMax}
              onChange={(e) => updateSetting('security', 'rateLimitMax', parseInt(e.target.value))}
            />
          </div>
        </div>
      )}
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="card-hover p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-white font-medium">Email Notifications</h4>
            <p className="text-gray-400 text-sm">Enable email notifications for users</p>
          </div>
          <button
            onClick={() => updateSetting('notifications', 'emailEnabled', !settings.notifications.emailEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.notifications.emailEnabled ? 'bg-primary' : 'bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.notifications.emailEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {settings.notifications.emailEnabled && (
        <div className="space-y-4">
          {[
            { key: 'welcomeEmail', label: 'Welcome Email', desc: 'Send welcome email to new users' },
            { key: 'subscriptionEmail', label: 'Subscription Emails', desc: 'Send subscription-related emails' },
            { key: 'paymentEmail', label: 'Payment Emails', desc: 'Send payment confirmation emails' },
            { key: 'reminderEmail', label: 'Reminder Emails', desc: 'Send video reminder emails' }
          ].map(({ key, label, desc }) => (
            <div key={key} className="card-hover p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">{label}</h4>
                  <p className="text-gray-400 text-sm">{desc}</p>
                </div>
                <button
                  onClick={() => updateSetting('notifications', key, !settings.notifications[key])}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.notifications[key] ? 'bg-primary' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.notifications[key] ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPaymentSettings = () => (
    <div className="space-y-6">
      <div className="card-hover p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-white font-medium">Stripe Integration</h4>
            <p className="text-gray-400 text-sm">Enable Stripe payment processing</p>
          </div>
          <button
            onClick={() => updateSetting('payments', 'stripeEnabled', !settings.payments.stripeEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.payments.stripeEnabled ? 'bg-primary' : 'bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.payments.stripeEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {settings.payments.stripeEnabled && (
        <div className="space-y-6">
          <div className="card-hover p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-white font-medium">Test Mode</h4>
                <p className="text-gray-400 text-sm">Use Stripe test environment</p>
              </div>
              <button
                onClick={() => updateSetting('payments', 'testMode', !settings.payments.testMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.payments.testMode ? 'bg-primary' : 'bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.payments.testMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Default Currency
              </label>
              <select
                className="input-field"
                value={settings.payments.currency}
                onChange={(e) => updateSetting('payments', 'currency', e.target.value)}
              >
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.01"
                className="input-field"
                value={settings.payments.taxRate}
                onChange={(e) => updateSetting('payments', 'taxRate', parseFloat(e.target.value))}
              />
            </div>
          </div>

          <div className="card-hover p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-white font-medium">Tax Calculation</h4>
                <p className="text-gray-400 text-sm">Include tax in subscription pricing</p>
              </div>
              <button
                onClick={() => updateSetting('payments', 'taxEnabled', !settings.payments.taxEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.payments.taxEnabled ? 'bg-primary' : 'bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.payments.taxEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Primary Color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              className="w-12 h-12 rounded-lg border border-white/10"
              value={settings.appearance.primaryColor}
              onChange={(e) => updateSetting('appearance', 'primaryColor', e.target.value)}
            />
            <input
              type="text"
              className="input-field flex-1"
              value={settings.appearance.primaryColor}
              onChange={(e) => updateSetting('appearance', 'primaryColor', e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Theme Mode
          </label>
          <select
            className="input-field"
            value={settings.appearance.darkMode ? 'dark' : 'light'}
            onChange={(e) => updateSetting('appearance', 'darkMode', e.target.value === 'dark')}
          >
            <option value="dark">Dark Mode</option>
            <option value="light">Light Mode</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Custom CSS
        </label>
        <textarea
          className="input-field min-h-[150px] resize-none font-mono text-sm"
          placeholder="/* Add custom CSS here */"
          value={settings.appearance.customCSS}
          onChange={(e) => updateSetting('appearance', 'customCSS', e.target.value)}
        />
      </div>
    </div>
  );

  const renderStorageSettings = () => (
    <div className="space-y-6">
      <div className="card-hover p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-white font-medium">Cloudinary Storage</h4>
            <p className="text-gray-400 text-sm">Use Cloudinary for media storage</p>
          </div>
          <button
            onClick={() => updateSetting('storage', 'cloudinaryEnabled', !settings.storage.cloudinaryEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.storage.cloudinaryEnabled ? 'bg-primary' : 'bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.storage.cloudinaryEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {settings.storage.cloudinaryEnabled && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cloudinary Folder
            </label>
            <input
              type="text"
              className="input-field"
              value={settings.storage.cloudinaryFolder}
              onChange={(e) => updateSetting('storage', 'cloudinaryFolder', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Default Video Quality
              </label>
              <select
                className="input-field"
                value={settings.storage.videoQuality}
                onChange={(e) => updateSetting('storage', 'videoQuality', e.target.value)}
              >
                <option value="720p">720p HD</option>
                <option value="1080p">1080p Full HD</option>
                <option value="4K">4K Ultra HD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Image Optimization
              </label>
              <select
                className="input-field"
                value={settings.storage.imageOptimization}
                onChange={(e) => updateSetting('storage', 'imageOptimization', e.target.value === 'true')}
              >
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralSettings();
      case 'security':
        return renderSecuritySettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'payments':
        return renderPaymentSettings();
      case 'appearance':
        return renderAppearanceSettings();
      case 'storage':
        return renderStorageSettings();
      default:
        return renderGeneralSettings();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Settings</h1>
          <p className="text-gray-400">Configure your platform settings</p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? (
            <div className="spinner w-4 h-4"></div>
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Settings
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-64">
          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="card">
            <div className="p-6">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;