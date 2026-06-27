import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { Heart, Search, ArrowRight, BookOpen, Handshake } from 'lucide-react';

export default function DonationCorner({ token, navigateToResource }) {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/donations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setDonations(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (id, title) => {
    if (!window.confirm(`Are you sure you want to claim "${title}"? This item is permanently gifted.`)) return;

    try {
      const res = await fetch(`/api/donations/claim/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert('Resource claimed! Please coordinates with owner via chat for pick-up.');
        fetchDonations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  return (
    <div className="space-y-6">
      <div className="relative p-6 rounded-2xl glass-card border border-brand-ice border-opacity-35 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-48 h-48 bg-pink-500 rounded-full blur-[80px] opacity-10 pointer-events-none"></div>
        <div className="space-y-2 max-w-lg">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-500 bg-opacity-25 text-pink-400 text-[10px] font-extrabold uppercase tracking-wide">
            <Heart size={10} /> Gift Catalog
          </span>
          <h2 className="text-2xl font-extrabold text-white">Donation Corner</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Final year students and peers list textbooks, stationery, and hostel furniture for free permanent hand-off. No strings attached!
          </p>
        </div>

        <div className="p-4 rounded-xl bg-brand-blue bg-opacity-50 text-slate-300 text-xs max-w-xs shrink-0 leading-relaxed border border-brand-blue border-opacity-40">
          ⭐ <strong>Giving increases score:</strong> Donating resources boosts your campus trust score and earns you the <em>Community Contributor</em> badge!
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(n => (
            <GlassCard key={n} className="h-64 animate-pulse" />
          ))}
        </div>
      ) : donations.length === 0 ? (
        <GlassCard className="text-center py-16 max-w-md mx-auto">
          <p className="text-slate-400 text-xs font-semibold mb-2">No donations active currently</p>
          <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
            All free resources have been claimed. Check back later or share a listing of your own to contribute to the community!
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((item) => (
            <GlassCard
              key={item.id}
              hoverGlow={true}
              onClick={() => navigateToResource(item.id)}
              className="flex flex-col h-full overflow-hidden p-0 relative"
            >
              <div className="h-40 bg-slate-900 border-b border-brand-blue border-opacity-40 relative">
                <img
                  src={item.image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500'}
                  alt={item.title}
                  className="w-full h-full object-cover opacity-80"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-pink-500 bg-opacity-90 text-white text-[9px] font-extrabold tracking-wider uppercase">
                  FREE GIFT
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white line-clamp-1 mb-1">{item.title}</h4>
                  <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed mb-4">{item.description}</p>
                </div>

                <div className="pt-3 border-t border-brand-blue border-opacity-35 flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1.5">
                    <img
                      src={item.owner.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${item.owner.name}`}
                      alt={item.owner.name}
                      className="w-5 h-5 rounded-full bg-slate-800"
                    />
                    <span className="text-[9px] font-bold text-slate-200 truncate max-w-[80px]">{item.owner.name}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClaim(item.id, item.title);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-[10px] font-extrabold flex items-center gap-1 shadow transition-all active:scale-95"
                  >
                    Claim Gift <ArrowRight size={10} />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
