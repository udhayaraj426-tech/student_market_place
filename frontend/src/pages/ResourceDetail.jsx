import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { Clock, Tag, Award, User, MessageSquare, Handshake, Heart, Send, Check, X, ClipboardCheck } from 'lucide-react';

export default function ResourceDetail({ resourceId, user, token, onNavigate, onOpenChat }) {
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Request Form State
  const [purpose, setPurpose] = useState('');
  const [duration, setDuration] = useState('');
  const [message, setMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Swap State
  const [myResources, setMyResources] = useState([]);
  const [selectedMyResourceId, setSelectedMyResourceId] = useState('');
  const [swapSuccess, setSwapSuccess] = useState(false);

  // Load resource details
  const fetchResourceDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/resources/${resourceId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResource(data);
      }
    } catch (err) {
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  // Load user's own available items (for Exchange propose dropdown)
  const fetchMyResources = async () => {
    try {
      const res = await fetch(`/api/resources?status=AVAILABLE`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        // filter where owner is logged-in user
        const mine = data.filter(r => r.ownerId === user.id);
        setMyResources(mine);
        if (mine.length > 0) setSelectedMyResourceId(mine[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (resourceId) {
      fetchResourceDetails();
      fetchMyResources();
    }
  }, [resourceId]);

  // Submit borrow request handler
  const handleBorrowRequest = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/borrow/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ resourceId, purpose, duration, message })
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setSubmitSuccess(true);
        fetchResourceDetails();
      }
    } catch (err) {
      setError('Failed to send borrow request.');
    }
  };

  // Submit swap proposal handler
  const handleSwapProposal = async (e) => {
    e.preventDefault();
    setError(null);
    if (!selectedMyResourceId) {
      setError('Please select one of your listings to offer in exchange.');
      return;
    }
    try {
      const res = await fetch('/api/exchange/propose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ offeredResourceId: selectedMyResourceId, targetResourceId: resourceId })
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setSwapSuccess(true);
        fetchResourceDetails();
      }
    } catch (err) {
      setError('Failed to propose swap.');
    }
  };

  // Accept/Reject requests (Owner privilege)
  const handleRequestStatus = async (requestId, newStatus) => {
    try {
      const res = await fetch(`/api/borrow/request/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        fetchResourceDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Transition request states (Owner actions)
  const handleTransitionAction = async (requestId, actionType) => {
    try {
      const res = await fetch(`/api/borrow/action/${requestId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action: actionType })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        fetchResourceDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleClaimDonation = async () => {
    try {
      const res = await fetch(`/api/donations/claim/${resourceId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert('Item claimed successfully! Check history in profile.');
        fetchResourceDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <GlassCard className="max-w-3xl mx-auto py-16 animate-pulse" />;
  }

  if (error && !resource) {
    return (
      <GlassCard className="max-w-md mx-auto text-center py-10">
        <p className="text-red-400 text-xs font-bold mb-4">{error}</p>
        <button onClick={() => onNavigate('dashboard')} className="text-xs text-brand-ice underline font-semibold">
          Return to Feed
        </button>
      </GlassCard>
    );
  }

  const isOwner = resource.ownerId === user.id;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Back button */}
      <button 
        onClick={() => onNavigate('dashboard')}
        className="text-xs font-semibold text-brand-light flex items-center gap-1 hover:text-white"
      >
        ← Back to Feed
      </button>

      {/* Main card panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Side - Image, Condition, Availability */}
        <div className="space-y-4">
          <GlassCard className="overflow-hidden p-0 h-80 relative">
            <img
              src={resource.image || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500'}
              alt={resource.title}
              className="w-full h-full object-cover"
            />
            <span className={`absolute top-4 right-4 px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider ${
              resource.status === 'AVAILABLE' ? 'bg-emerald-500 bg-opacity-95 text-white' : 'bg-red-500 bg-opacity-95 text-white'
            }`}>
              {resource.status}
            </span>
          </GlassCard>

          <div className="grid grid-cols-3 gap-3">
            <GlassCard className="text-center py-3">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Condition</span>
              <span className="text-xs font-extrabold text-white">{resource.condition.replace('_', ' ')}</span>
            </GlassCard>

            <GlassCard className="text-center py-3">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Period</span>
              <span className="text-xs font-extrabold text-white">{resource.availabilityPeriod}</span>
            </GlassCard>

            <GlassCard className="text-center py-3">
              <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Pass-Down</span>
              <span className="text-xs font-extrabold text-white">{resource.isPassDown ? 'YES' : 'NO'}</span>
            </GlassCard>
          </div>
        </div>

        {/* Right Side - Description, Owner Info, Actions */}
        <div className="space-y-6">
          <GlassCard>
            <span className="text-[10px] text-brand-ice font-bold uppercase tracking-wider mb-2 block">
              {resource.category.replace('_', ' ')}
            </span>
            <h2 className="text-2xl font-extrabold text-white mb-3">{resource.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-6">{resource.description}</p>

            {/* Owner badge and stats */}
            <div className="p-4 rounded-xl bg-brand-blue bg-opacity-40 border border-brand-blue border-opacity-40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={resource.owner.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${resource.owner.name}`}
                  alt={resource.owner.name}
                  className="w-10 h-10 rounded-full bg-slate-800"
                />
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    {resource.owner.name}
                    <Award size={12} className="text-brand-ice" />
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{resource.owner.department} student</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] text-slate-400">Trust Score</p>
                <p className="text-sm font-extrabold text-white">⭐ {resource.owner.trustScore.toFixed(1)}</p>
              </div>
            </div>

            {/* Bottom Actions */}
            {!isOwner && resource.status === 'AVAILABLE' && (
              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => onOpenChat(resource.owner)}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-700 hover:border-brand-ice hover:bg-brand-blue hover:bg-opacity-40 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <MessageSquare size={14} className="text-brand-ice" />
                  Chat with Owner
                </button>

                {resource.isDonation && (
                  <button
                    onClick={handleClaimDonation}
                    className="flex-1 py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md"
                  >
                    <Heart size={14} />
                    Claim Free Gift
                  </button>
                )}
              </div>
            )}
          </GlassCard>
        </div>

      </div>

      {/* Forms and Request Status Control Panels */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* If user is owner: show incoming requests list */}
        {isOwner && (
          <GlassCard>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Request Log Management</h3>
            
            {resource.borrowRequests.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No active requests logged for this listing.</p>
            ) : (
              <div className="space-y-4">
                {resource.borrowRequests.map((req) => (
                  <div 
                    key={req.id}
                    className="p-4 rounded-xl border border-brand-blue border-opacity-35 bg-brand-blue bg-opacity-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <img
                          src={req.borrower.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${req.borrower.name}`}
                          alt={req.borrower.name}
                          className="w-5 h-5 rounded-full bg-slate-800"
                        />
                        <span className="text-xs font-bold text-white">{req.borrower.name}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                          req.status === 'PENDING' ? 'bg-yellow-500 bg-opacity-25 text-yellow-400' :
                          req.status === 'APPROVED' ? 'bg-emerald-500 bg-opacity-25 text-emerald-400' :
                          req.status === 'BORROWED' ? 'bg-blue-500 bg-opacity-25 text-blue-400' :
                          'bg-slate-500 bg-opacity-25 text-slate-400'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300"><strong>Purpose:</strong> {req.purpose}</p>
                      <p className="text-[10px] text-slate-400"><strong>Requested for:</strong> {req.duration}</p>
                      {req.message && (
                        <p className="text-[10px] text-slate-400 italic">"{req.message}"</p>
                      )}
                    </div>

                    <div className="flex gap-2 shrink-0">
                      {req.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleRequestStatus(req.id, 'APPROVED')}
                            className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 active:scale-95"
                          >
                            <Check size={12} /> Approve
                          </button>
                          <button
                            onClick={() => handleRequestStatus(req.id, 'REJECTED')}
                            className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 active:scale-95"
                          >
                            <X size={12} /> Reject
                          </button>
                        </>
                      )}

                      {req.status === 'APPROVED' && (
                        <button
                          onClick={() => handleTransitionAction(req.id, 'START')}
                          className="p-2.5 bg-brand-ice hover:bg-opacity-80 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 active:scale-95"
                        >
                          <ClipboardCheck size={12} /> Mark as Borrowed
                        </button>
                      )}

                      {req.status === 'BORROWED' && (
                        <button
                          onClick={() => handleTransitionAction(req.id, 'COMPLETE')}
                          className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 active:scale-95"
                        >
                          <Check size={12} /> Mark as Returned
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        )}

        {/* If user is borrower: show borrow/exchange requests submit cards */}
        {!isOwner && resource.status === 'AVAILABLE' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Borrow Request card */}
            <GlassCard>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock size={16} className="text-brand-ice" />
                Submit Borrow Request
              </h3>

              {submitSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-500 bg-opacity-15 border border-emerald-500 border-opacity-35 text-xs text-emerald-400 text-center font-bold">
                  Borrow request submitted! The owner has been notified.
                </div>
              ) : (
                <form onSubmit={handleBorrowRequest} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Purpose / Course Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Midterm prep, lab session"
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Duration Needed</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 5 Days, 1 Week"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Additional Message</label>
                    <textarea
                      placeholder="Explain how carefully you'll handle it..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 text-white font-bold text-xs hover:from-cyan-400 hover:to-blue-400 transition-all active:scale-95 flex items-center justify-center gap-1 shadow-md"
                  >
                    <Send size={12} /> Submit Request
                  </button>
                </form>
              )}
            </GlassCard>

            {/* Exchange proposal card */}
            <GlassCard>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <Handshake size={16} className="text-brand-ice" />
                Propose Barter Swap
              </h3>

              {swapSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-500 bg-opacity-15 border border-emerald-500 border-opacity-35 text-xs text-emerald-400 text-center font-bold">
                  Barter swap proposed! The owner has been notified.
                </div>
              ) : myResources.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  You don't have any items active in your share catalog. List an item as 'AVAILABLE' first to propose a swap!
                </div>
              ) : (
                <form onSubmit={handleSwapProposal} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Offered item catalog</label>
                    <select
                      value={selectedMyResourceId}
                      onChange={(e) => setSelectedMyResourceId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-xs cursor-pointer"
                    >
                      {myResources.map(r => (
                        <option key={r.id} value={r.id}>{r.title} ({r.category})</option>
                      ))}
                    </select>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed italic">
                    Proposing a swap locks both resources for other requests once the owner accepts, until the handoff completes.
                  </p>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 text-white font-bold text-xs hover:from-cyan-400 hover:to-blue-400 transition-all active:scale-95 flex items-center justify-center gap-1 shadow-md"
                  >
                    <Handshake size={12} /> Propose Exchange Swap
                  </button>
                </form>
              )}
            </GlassCard>

          </div>
        )}
      </div>

    </div>
  );
}
