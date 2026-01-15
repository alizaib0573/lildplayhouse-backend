import React from 'react';
import { Menu, Search, Bell } from 'lucide-react';

const Header = () => {
  return (
    <header className="h-16 bg-[#1A1A1A] border-b border-white/10 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <button className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Menu className="w-5 h-5 text-gray-400" />
        </button>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary focus:bg-white/10 w-64 lg:w-96 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Bell className="w-5 h-5 text-gray-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full"></span>
        </button>
        
        <div className="text-right hidden md:block">
          <p className="text-sm font-medium text-white">Admin Panel</p>
          <p className="text-xs text-gray-400">Lil D's Playhouse</p>
        </div>
      </div>
    </header>
  );
};

export default Header;