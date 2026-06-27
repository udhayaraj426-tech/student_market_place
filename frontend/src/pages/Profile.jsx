import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { Award, UserCheck, ShieldAlert, Clock, ArrowRight, ShieldCheck, Heart, LogOut, FileText } from 'lucide-react';

export default function Profile({ user, token, navigateToResource, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load complete profile including listings
  const fetchProfileDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setProfile(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load borrowing history logs
  const fetchBorrowHistory = async () => {
    try {
      const res = await fetch('/api/borrow/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setHistory(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyRequest = async () => {
    setVerifying(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ verificationMethod: 'Student ID Upload', details: 'Simulated verification' })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert('Verification success! Badges and permissions updated.');
        // Update local session
        localStorage.setItem('user', JSON.stringify(data.user));
        fetchProfileDetails();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    fetchProfileDetails();
    fetchBorrowHistory();
  }, [token]);

  if (loading || !profile) {
    return <GlassCard className="max-w-3xl mx-auto py-16 animate-pulse" />;
  }

  const badgeArray = profile.badges ? profile.badges.split(',') : [];

  return (
    <div className="space-y-8">
      
      {/* Profile info header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* User Card */}
        <GlassCard className="col-span-1 border border-brand-ice border-opacity-35 flex flex-col items-center text-center p-6">
          <img
            src={profile.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.name}`}
            alt={profile.name}
            className="w-24 h-24 rounded-full bg-slate-800 border-2 border-brand-ice p-1.5 shadow-md mb-4"
          />

          <h3 className="text-base font-extrabold text-white">{profile.name}</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">{profile.email}</p>
          
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            <span className="px-2.5 py-1 rounded bg-brand-blue bg-opacity-70 text-slate-300 text-[9px] font-bold">
              {profile.department}
            </span>
            <span className="px-2.5 py-1 rounded bg-brand-blue bg-opacity-70 text-slate-300 text-[9px] font-bold">
              {profile.academicYear}
            </span>
          </div>

          {/* Verification Status */}
          <div className="w-full mt-6 pt-5 border-t border-brand-blue border-opacity-35">
            {profile.isVerified ? (
              <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-25 px-4 py-2 rounded-xl">
                <ShieldCheck size={16} /> Verified Student
              </div>
            ) : (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-yellow-400 text-xs font-bold bg-yellow-500 bg-opacity-10 border border-yellow-500 border-opacity-25 px-4 py-2 rounded-xl">
                  <ShieldAlert size={16} /> Unverified Account
                </div>
                <button
                  onClick={handleVerifyRequest}
                  disabled={verifying}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold text-xs shadow transition-all active:scale-95 disabled:opacity-50"
                >
                  {verifying ? 'Verifying...' : 'Simulate OTP ID Verification'}
                </button>
              </div>
            )}
          </div>
        </GlassCard>

        {/* User metrics & achievements */}
        <div className="col-span-2 space-y-6">
          <GlassCard className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            
            <div className="text-center p-3 rounded-xl bg-brand-blue bg-opacity-20 border border-brand-blue border-opacity-25">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Trust Score</span>
              <span className="text-2xl font-extrabold text-white mt-1 block">⭐ {profile.trustScore.toFixed(1)}</span>
            </div>

            <div className="text-center p-3 rounded-xl bg-brand-blue bg-opacity-20 border border-brand-blue border-opacity-25">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Shared listings</span>
              <span className="text-2xl font-extrabold text-white mt-1 block">{profile.resources ? profile.resources.length : 0}</span>
            </div>

            <div className="col-span-2 sm:col-span-1 text-center p-3 rounded-xl bg-brand-blue bg-opacity-20 border border-brand-blue border-opacity-25">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Badge Status</span>
              <span className="text-xs font-extrabold text-brand-light mt-2.5 block truncate">
                {badgeArray[0] || '🥉 Helpful Student'}
              </span>
            </div>

          </GlassCard>

          {/* Badges icons showcase */}
          <GlassCard>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Award size={16} className="text-brand-ice" />
              Awarded Peer Badges
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: '🥉 Helpful Student', desc: 'Default verified student badge' },
                { name: '🥈 Trusted Sharer', desc: 'Successful shares and ratings' },
                { name: '🥇 Community Contributor', desc: 'Rating average above 4.5' },
                { name: '🏆 Campus Hero', desc: 'Top rating average above 4.8' }
              ].map(badge => {
                const isEarned = profile.badges.includes(badge.name.split(' ')[1]);
                return (
                  <div 
                    key={badge.name}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isEarned 
                        ? 'border-brand-ice border-opacity-30 bg-brand-blue bg-opacity-35' 
                        : 'border-slate-800 opacity-35'
                    }`}
                  >
                    <p className="text-xs font-bold text-white truncate">{badge.name}</p>
                    <p className="text-[9px] text-slate-400 mt-1 leading-snug">{badge.desc}</p>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* Borrowing / Exchange History list */}
      <div className="grid grid-cols-1 gap-6">
        <GlassCard>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Clock size={16} className="text-brand-ice" />
            Borrowing & Lending Logs
          </h3>

          {history.length === 0 ? (
            <p className="text-xs text-slate-500 py-10 text-center">No transactions completed yet.</p>
          ) : (
            <div className="space-y-4">
              {history.map(log => {
                const isLender = log.resource.ownerId === profile.id;
                return (
                  <div
                    key={log.id}
                    onClick={() => navigateToResource(log.resourceId)}
                    className="p-4 rounded-xl border border-brand-blue border-opacity-35 hover:border-brand-ice cursor-pointer bg-brand-blue bg-opacity-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                          isLender ? 'bg-indigo-500 bg-opacity-25 text-indigo-400' : 'bg-emerald-500 bg-opacity-25 text-emerald-400'
                        }`}>
                          {isLender ? 'Lending log' : 'Borrowing log'}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white">{log.resource.title}</h4>
                      <p className="text-[10px] text-slate-400">
                        {isLender ? `Borrower: ${log.borrower.name}` : `Lender: ${log.resource.owner.name}`}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase ${
                        log.status === 'RETURNED' ? 'bg-slate-500 bg-opacity-20 text-slate-400' : 'bg-emerald-500 bg-opacity-20 text-emerald-400 animate-pulse'
                      }`}>
                        {log.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Logout triggers */}
      <div className="flex justify-center">
        <button
          onClick={onLogout}
          className="px-6 py-2.5 bg-red-600 bg-opacity-20 hover:bg-red-500 hover:text-white border border-red-500 border-opacity-30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
        >
          <LogOut size={14} /> Log Out Account
        </button>
      </div>

    </div>
  );
}
