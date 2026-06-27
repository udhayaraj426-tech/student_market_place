import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import GlassCard from '../components/GlassCard';
import { BookOpen, Laptop, Cpu, Home, Trophy, ArrowRight, ShieldCheck, Tag } from 'lucide-react';

export default function Dashboard({ navigateToResource, onNavigate, token }) {
  const [resources, setResources] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch list of resources from API
  const fetchResources = async () => {
    try {
      setLoading(true);
      const url = `/api/resources?category=${selectedCategory !== 'ALL' ? selectedCategory : ''}&search=${searchQuery}`;
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setResources(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch dashboard stats from Admin API
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    fetchStats();
  }, []);

  const categories = [
    { id: 'ALL', label: 'All Listings', icon: <Tag size={16} /> },
    { id: 'ACADEMIC', label: 'Academic', icon: <BookOpen size={16} /> },
    { id: 'ELECTRONICS', label: 'Electronics', icon: <Laptop size={16} /> },
    { id: 'PROJECT_COMPONENTS', label: 'Project Kits', icon: <Cpu size={16} /> },
    { id: 'HOSTEL_ESSENTIALS', label: 'Hostel Gear', icon: <Home size={16} /> },
    { id: 'SPORTS', label: 'Sports', icon: <Trophy size={16} /> }
  ];

  return (
    <div className="space-y-10">
      
      {/* Hero Header */}
      <Hero 
        onSearchSubmit={setSearchQuery} 
        stats={stats} 
      />

      {/* Category Tabs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Browse Categories</h3>
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-xs text-brand-ice hover:underline font-semibold"
            >
              Clear Search Query
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scroll-smooth">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all border ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-ice to-blue-500 text-white border-transparent shadow-md'
                    : 'glass-card text-slate-300 hover:text-white border-brand-blue border-opacity-40 hover:border-brand-ice'
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            {selectedCategory === 'ALL' ? 'Trending Resources' : `${selectedCategory.replace('_', ' ')} Hub`}
          </h3>
          <span className="text-xs text-slate-400 font-semibold">{resources.length} active listings</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <GlassCard key={n} className="h-64 animate-pulse" />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <GlassCard className="text-center py-16 max-w-md mx-auto">
            <p className="text-slate-400 text-xs font-semibold mb-2">No matching resources found</p>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto mb-5 leading-relaxed">
              Try a different keyword or be the first to list a resource in this category to help out your peers.
            </p>
            <button
              onClick={() => onNavigate('share')}
              className="px-5 py-2 rounded-xl bg-brand-ice bg-opacity-20 text-brand-light border border-brand-ice border-opacity-40 font-bold text-xs hover:bg-brand-ice hover:text-white transition-all"
            >
              Share a Resource
            </button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((item) => (
              <GlassCard 
                key={item.id} 
                hoverGlow={true} 
                onClick={() => navigateToResource(item.id)}
                className="flex flex-col h-full overflow-hidden p-0 relative"
              >
                {/* Image Showcase */}
                <div className="relative h-44 w-full bg-slate-900 border-b border-brand-blue border-opacity-40">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500'}
                    alt={item.title}
                    className="w-full h-full object-cover opacity-80"
                  />
                  {/* Status Tag */}
                  <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[9px] font-extrabold tracking-wider uppercase ${
                    item.status === 'AVAILABLE' ? 'bg-emerald-500 bg-opacity-80 text-white' : 'bg-red-500 bg-opacity-80 text-white'
                  }`}>
                    {item.status}
                  </span>
                  
                  {/* Extra badging */}
                  {item.isDonation && (
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-pink-500 bg-opacity-90 text-white text-[9px] font-extrabold tracking-wider uppercase">
                      Gift / Donation
                    </span>
                  )}
                  {item.isPassDown && (
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-yellow-500 bg-opacity-95 text-brand-dark text-[9px] font-extrabold tracking-wider uppercase">
                      Pass-Down Hub
                    </span>
                  )}
                </div>

                {/* Details info */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-brand-ice font-bold uppercase tracking-wider mb-1 block">
                      {item.category.replace('_', ' ')}
                    </span>
                    <h4 className="text-sm font-bold text-white line-clamp-1 mb-1.5">{item.title}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-4">{item.description}</p>
                  </div>

                  {/* Owner Info Footer */}
                  <div className="pt-3 border-t border-brand-blue border-opacity-35 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2">
                      <img
                        src={item.owner.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${item.owner.name}`}
                        alt={item.owner.name}
                        className="w-6.5 h-6.5 rounded-full bg-slate-800"
                      />
                      <div>
                        <p className="text-[10px] font-bold text-slate-200 truncate max-w-[100px]">{item.owner.name}</p>
                        <p className="text-[9px] text-slate-400 flex items-center gap-0.5">
                          ⭐ {item.owner.trustScore.toFixed(1)}
                        </p>
                      </div>
                    </div>
                    
                    <span className="text-[10px] text-slate-400 font-semibold italic flex items-center gap-1">
                      {item.availabilityPeriod}
                      <ArrowRight size={12} className="text-brand-ice" />
                    </span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
