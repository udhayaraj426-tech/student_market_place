import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { Handshake, ArrowRight, Check, X, ShieldAlert, Sparkles } from 'lucide-react';

export default function ExchangeHub({ token, navigateToResource }) {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/exchange/my-proposals', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setProposals(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    try {
      const res = await fetch(`/api/exchange/action/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        fetchProposals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Handshake size={24} className="text-brand-ice" />
          Exchange Hub & Barter Matcher
        </h2>
        <p className="text-xs text-slate-400 mt-1">Swap books and tools with peers without transaction fees or shopping costs.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4">
          <GlassCard className="h-32 animate-pulse" />
        </div>
      ) : proposals.length === 0 ? (
        <GlassCard className="text-center py-16 max-w-md mx-auto">
          <p className="text-slate-400 text-xs font-semibold mb-2">No swap proposals logged</p>
          <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
            Exchange proposals occur when a student offers to trade one of their items for a resource listed in the directory. Visit a resource details page to propose a swap!
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {proposals.map((prop) => {
            return (
              <GlassCard 
                key={prop.id}
                className="border border-brand-blue border-opacity-35 bg-brand-blue bg-opacity-15 p-5 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Swap Match Cards Layout */}
                <div className="flex-1 flex flex-col sm:flex-row items-center gap-4.5">
                  
                  {/* Offered Item */}
                  <div 
                    onClick={() => navigateToResource(prop.offeredResourceId)}
                    className="w-full sm:w-1/2 glass-card hover:bg-brand-blue hover:bg-opacity-20 cursor-pointer p-3 border border-brand-ice border-opacity-15 rounded-xl flex items-center gap-3"
                  >
                    <img 
                      src={prop.offeredResource.image || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500'} 
                      alt={prop.offeredResource.title} 
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <span className="text-[8px] text-brand-ice font-bold uppercase tracking-wider block">Offered Item</span>
                      <p className="text-xs font-bold text-white truncate">{prop.offeredResource.title}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Owner: {prop.offeredResource.owner.name}</p>
                    </div>
                  </div>

                  <ArrowRight size={20} className="text-brand-ice shrink-0 hidden sm:block rotate-90 sm:rotate-0" />

                  {/* Target Item */}
                  <div 
                    onClick={() => navigateToResource(prop.targetResourceId)}
                    className="w-full sm:w-1/2 glass-card hover:bg-brand-blue hover:bg-opacity-20 cursor-pointer p-3 border border-brand-ice border-opacity-15 rounded-xl flex items-center gap-3"
                  >
                    <img 
                      src={prop.targetResource.image || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500'} 
                      alt={prop.targetResource.title} 
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <span className="text-[8px] text-brand-ice font-bold uppercase tracking-wider block">Looking For</span>
                      <p className="text-xs font-bold text-white truncate">{prop.targetResource.title}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Owner: {prop.targetResource.owner.name}</p>
                    </div>
                  </div>

                </div>

                {/* Status Column & Action Buttons */}
                <div className="flex items-center gap-4 justify-between md:justify-end shrink-0 border-t border-brand-blue border-opacity-35 pt-4 md:pt-0 md:border-0">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wide">Status</span>
                    <span className={`text-[10px] font-extrabold tracking-wider uppercase ${
                      prop.status === 'PENDING' ? 'text-yellow-400' :
                      prop.status === 'APPROVED' ? 'text-emerald-400 animate-pulse' :
                      prop.status === 'REJECTED' ? 'text-red-400' :
                      'text-brand-ice'
                    }`}>
                      {prop.status}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    {/* If Pending & targetOwner is logged-in user: show Accept/Reject */}
                    {prop.status === 'PENDING' && prop.targetResource.ownerId === prop.targetResource.ownerId && (
                      <>
                        <button
                          onClick={() => handleAction(prop.id, 'APPROVED')}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shadow"
                        >
                          <Check size={12} /> Accept
                        </button>
                        <button
                          onClick={() => handleAction(prop.id, 'REJECTED')}
                          className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shadow"
                        >
                          <X size={12} /> Decline
                        </button>
                      </>
                    )}

                    {/* If Approved & participant wants to complete */}
                    {prop.status === 'APPROVED' && (
                      <button
                        onClick={() => handleAction(prop.id, 'COMPLETED')}
                        className="px-4 py-2 bg-gradient-to-r from-brand-ice to-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow active:scale-95 transition-all"
                      >
                        <Handshake size={14} /> Mark as Exchanged
                      </button>
                    )}
                  </div>
                </div>

              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
