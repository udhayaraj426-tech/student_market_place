import React, { useState } from 'react';
import { Bell, User, LogOut, ShieldAlert, Sparkles, MessageSquare, Handshake } from 'lucide-react';
import GlassCard from './GlassCard';

export default function Navbar({ 
  user, 
  currentPage, 
  setCurrentPage, 
  notifications = [], 
  onMarkNotificationsRead,
  onOpenChat,
  token,
  onLogout 
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkRead = async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      onMarkNotificationsRead();
      setShowNotifications(false);
    } catch (err) {
      console.error(err);
    }
  };

  const isAdmin = user.email.includes('admin') || user.email === 'admin@collegeshare.edu';

  return (
    <nav className="sticky top-0 z-40 w-full glass-card border-b border-brand-blue border-opacity-40 shadow-glass backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <div 
          onClick={() => setCurrentPage('dashboard')}
          className="flex items-center gap-2 cursor-pointer font-sans select-none"
        >
          <div className="p-2 bg-gradient-to-br from-brand-ice to-blue-500 rounded-xl text-white shadow-md">
            <Handshake size={20} />
          </div>
          <div>
            <span className="text-xl font-extrabold text-white tracking-tight">College<span className="text-brand-ice">Share</span></span>
            <span className="hidden sm:block text-[9px] text-slate-400 font-semibold tracking-widest uppercase -mt-1">Borrow. Share. Help.</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-center gap-1.5">
          {(isAdmin
            ? [
                { id: 'admin-dashboard', label: 'Admin Dashboard' },
                { id: 'admin-verifications', label: 'Verification Queue' }
              ]
            : [
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'share', label: 'Share Resource' },
                { id: 'exchange', label: 'Exchange Hub' },
                { id: 'donations', label: 'Donation Corner' },
                { id: 'pass-down', label: 'Pass-Down Hub' }
              ]
          ).map(tab => {
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentPage(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive 
                    ? 'bg-brand-ice bg-opacity-20 text-brand-light border border-brand-ice border-opacity-30'
                    : 'text-slate-300 hover:text-white hover:bg-brand-blue hover:bg-opacity-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* User actions */}
        <div className="flex items-center gap-3">
          
          {!isAdmin && (
            <>
              {/* Chat Launcher */}
              <button
                onClick={onOpenChat}
                title="Open Conversations"
                className="relative p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-brand-ice hover:border-brand-ice hover:bg-brand-blue hover:bg-opacity-40 transition-all"
              >
                <MessageSquare size={18} />
              </button>

              {/* Notifications bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-brand-ice hover:border-brand-ice hover:bg-brand-blue hover:bg-opacity-40 transition-all"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-bounce">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown list */}
                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 rounded-2xl glass-card border border-brand-blue border-opacity-60 shadow-glass-glow overflow-hidden z-50">
                    <div className="p-4 border-b border-brand-blue border-opacity-40 flex items-center justify-between">
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Campus Alerts</span>
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkRead}
                          className="text-[10px] text-brand-ice hover:underline font-semibold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    
                    <div className="max-h-64 overflow-y-auto divide-y divide-brand-blue divide-opacity-35">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            className={`p-3.5 transition-colors ${!n.isRead ? 'bg-brand-blue bg-opacity-25' : 'hover:bg-brand-blue hover:bg-opacity-15'}`}
                          >
                            <p className="text-xs font-bold text-white">{n.title}</p>
                            <p className="text-[11px] text-slate-300 mt-1">{n.message}</p>
                            <p className="text-[9px] text-slate-500 mt-1.5">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User profile navigation avatar */}
              <div 
                onClick={() => setCurrentPage('profile')}
                className={`flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border cursor-pointer select-none transition-all ${
                  currentPage === 'profile'
                    ? 'bg-brand-ice bg-opacity-25 border-brand-ice text-brand-light'
                    : 'border-slate-800 hover:border-slate-700 hover:bg-brand-blue hover:bg-opacity-30'
                }`}
              >
                <img 
                  src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user.name)}`} 
                  alt={user.name} 
                  className="w-6 h-6 rounded-full bg-slate-800"
                />
                <span className="hidden lg:block text-xs font-semibold text-white">{user.name.split(' ')[0]}</span>
              </div>
            </>
          )}

          {isAdmin && (
            <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border border-red-500 bg-red-950 bg-opacity-20 text-red-400">
              <img 
                src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user.name)}`} 
                alt={user.name} 
                className="w-6 h-6 rounded-full bg-slate-800"
              />
              <span className="hidden lg:block text-xs font-semibold">{user.name.split(' ')[0]} (Admin)</span>
            </div>
          )}

          {/* Logout button */}
          <button
            onClick={onLogout}
            title="Log Out"
            className="p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500 hover:bg-red-950 hover:bg-opacity-25 transition-colors"
          >
            <LogOut size={18} />
          </button>

        </div>
      </div>

      {/* Mobile Nav Tabs Overlay */}
      <div className="flex md:hidden items-center justify-around mt-4 pt-3.5 border-t border-brand-blue border-opacity-30">
        {(isAdmin
          ? [
              { id: 'admin-dashboard', label: 'Admin' },
              { id: 'admin-verifications', label: 'Verification' }
            ]
          : [
              { id: 'dashboard', label: 'Feed' },
              { id: 'share', label: 'Share' },
              { id: 'exchange', label: 'Swap' },
              { id: 'donations', label: 'Free' },
              { id: 'pass-down', label: 'Hub' }
            ]
        ).map(tab => (
          <button
            key={tab.id}
            onClick={() => setCurrentPage(tab.id)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              currentPage === tab.id 
                ? 'bg-brand-ice bg-opacity-20 text-brand-light border border-brand-ice border-opacity-30'
                : 'text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
