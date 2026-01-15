import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Video, 
  Film, 
  Users, 
  CreditCard, 
  Settings,
  LogOut,
  Menu,
  Zap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { admin, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/videos', icon: Video, label: 'Videos' },
    { path: '/series', icon: Film, label: 'Series' },
    { path: '/users', icon: Users, label: 'Users' },
    { path: '/subscriptions', icon: CreditCard, label: 'Subscriptions' },
    { path: '/services', icon: Zap, label: 'Services' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="w-64 bg-[#1A1A1A] border-r border-white/10 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-lg">bolt</span>
          </div>
          <div>
            <h2 className="text-white text-lg font-black tracking-tighter uppercase italic">
              LIL D'S
            </h2>
            <p className="text-primary text-xs not-italic">ADMIN</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon 
                    className={`w-5 h-5 ${isActive ? 'text-primary' : 'group-hover:text-white'}`} 
                  />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-white/10">
        <div className="mb-4">
          <p className="text-white font-medium">
            {admin?.firstName} {admin?.lastName}
          </p>
          <p className="text-gray-400 text-sm capitalize">
            {admin?.role?.replace('_', ' ')}
          </p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-red-500/10 transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:text-red-500" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;