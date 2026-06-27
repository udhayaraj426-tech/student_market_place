import React, { useState } from 'react';
import { Search, Sparkles, BookOpen, Repeat, Heart, GraduationCap } from 'lucide-react';
import GlassCard from './GlassCard';

export default function Hero({ onSearchSubmit, stats = {} }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit(query);
  };

  return (
    <div className="relative mb-12">
      {/* Decorative background glows */}
      <div className="absolute -top-16 -left-16 w-72 h-72 bg-brand-ice rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
      <div className="absolute top-20 -right-20 w-80 h-80 bg-blue-500 rounded-full blur-[140px] opacity-15 pointer-events-none"></div>

      <div className="text-center py-10 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-blue bg-opacity-40 border border-brand-ice border-opacity-30 text-brand-light text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse-glow">
          <Sparkles size={14} className="text-brand-ice" />
          Trusted Campus Exchange Network
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 font-sans">
          Borrow. Share. <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-ice to-blue-400 glow-text">Help.</span> Repeat.
        </h1>
        
        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
          Welcome to <span className="text-brand-light font-semibold">CollegeShare</span>, the community network where verified students pool textbooks, notes, lab tools, and project gear to save money and reduce waste.
        </p>

        {/* Global Search Bar */}
        <form onSubmit={handleSubmit} className="relative max-w-xl mx-auto mb-10 px-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search textbooks, calculators, project kits..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-24 py-4 rounded-2xl glass-input text-base shadow-glass focus:ring-1 focus:ring-brand-ice"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <button
              type="submit"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 px-5 py-2 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-semibold text-sm transition-all shadow-md active:scale-95"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto px-4">
        <GlassCard className="flex items-center gap-4 py-4" hoverGlow={true}>
          <div className="p-3 rounded-xl bg-brand-blue text-brand-ice bg-opacity-50">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.totalResources || 8}</p>
            <p className="text-xs text-slate-400 font-medium">Resources Shared</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 py-4" hoverGlow={true}>
          <div className="p-3 rounded-xl bg-brand-blue text-green-400 bg-opacity-50">
            <Repeat size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.activeBorrowings || 1}</p>
            <p className="text-xs text-slate-400 font-medium">Active Borrows</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 py-4" hoverGlow={true}>
          <div className="p-3 rounded-xl bg-brand-blue text-pink-400 bg-opacity-50">
            <Heart size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.totalDonations || 1}</p>
            <p className="text-xs text-slate-400 font-medium">Total Donations</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 py-4" hoverGlow={true}>
          <div className="p-3 rounded-xl bg-brand-blue text-yellow-400 bg-opacity-50">
            <GraduationCap size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.totalStudents || 4}</p>
            <p className="text-xs text-slate-400 font-medium">Verified Peers</p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
