import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { ShieldAlert, UserCheck, AlertCircle, Trash, BarChart, Users, BookOpen } from 'lucide-react';

export default function AdminDashboard({ token, view = 'stats' }) {
  const [stats, setStats] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch stats
      const statsRes = await fetch('/api/admin/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (!statsData.error) setStats(statsData);

      // Fetch pending users
      const usersRes = await fetch('/api/admin/pending-users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersData = await usersRes.json();
      if (!usersData.error) setPendingUsers(usersData);

      // Fetch reports
      const reportsRes = await fetch('/api/admin/reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const reportsData = await reportsRes.json();
      if (!reportsData.error) setReports(reportsData);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (userId) => {
    try {
      const res = await fetch(`/api/admin/approve-user/${userId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert('User verified successfully!');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteListing = async (resourceId) => {
    if (!window.confirm('Are you sure you want to delete this resource listing as spam?')) return;
    try {
      const res = await fetch(`/api/admin/resource/${resourceId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert('Spam listing deleted successfully.');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <GlassCard className="max-w-3xl mx-auto py-16 animate-pulse" />;
  }

  if (view === 'verifications') {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <UserCheck size={24} className="text-brand-ice" />
            Student ID Verification Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">Review student college registration files, verifications, and approve accounts.</p>
        </div>

        <GlassCard>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <UserCheck size={18} className="text-brand-ice" />
            Pending Verifications Queue
          </h3>

          {pendingUsers.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">All user accounts are verified. Verification queue is empty.</p>
          ) : (
            <div className="space-y-4">
              {pendingUsers.map(u => (
                <div 
                  key={u.id}
                  className="p-3.5 rounded-xl border border-brand-blue border-opacity-35 bg-brand-blue bg-opacity-20 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{u.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                    <p className="text-[9px] text-slate-500 mt-1">{u.department} • {u.academicYear}</p>
                  </div>
                  <button
                    onClick={() => handleApproveUser(u.id)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold active:scale-95 transition-all shadow"
                  >
                    Verify Student Profile
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <ShieldAlert size={24} className="text-red-400" />
          Admin Moderation & Analytics
        </h2>
        <p className="text-xs text-slate-400 mt-1">Manage student content listings, analyze platform metrics, and handle guidelines reports.</p>
      </div>

      {/* Analytics Summary */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="flex items-center gap-4 py-4">
            <div className="p-3.5 bg-brand-blue bg-opacity-40 text-brand-ice rounded-xl">
              <Users size={24} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">{stats.totalStudents}</p>
              <p className="text-xs text-slate-400 font-semibold">Total Students</p>
            </div>
          </GlassCard>

          <GlassCard className="flex items-center gap-4 py-4">
            <div className="p-3.5 bg-brand-blue bg-opacity-40 text-green-400 rounded-xl">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">{stats.totalResources}</p>
              <p className="text-xs text-slate-400 font-semibold">Total Resources</p>
            </div>
          </GlassCard>

          <GlassCard className="flex items-center gap-4 py-4">
            <div className="p-3.5 bg-brand-blue bg-opacity-40 text-yellow-400 rounded-xl">
              <ShieldAlert size={24} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">{reports.length}</p>
              <p className="text-xs text-slate-400 font-semibold">Active Flags</p>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Flagged moderation logs log */}
      <GlassCard>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
          <AlertCircle size={18} className="text-red-400" />
          Moderation Flags Log
        </h3>

        {reports.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No reports filed against campus listings or users.</p>
        ) : (
          <div className="space-y-4">
            {reports.map(rep => (
              <div 
                key={rep.id}
                className="p-3.5 rounded-xl border border-brand-blue border-opacity-35 bg-brand-blue bg-opacity-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded bg-red-500 bg-opacity-25 text-red-400">
                      {rep.status}
                    </span>
                    <span className="text-[10px] text-slate-400">Filed by: {rep.reporter.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-200"><strong>Flag Reason:</strong> "{rep.reason}"</p>
                  {rep.resource && (
                    <p className="text-[10px] text-slate-400"><strong>Listing Flagged:</strong> {rep.resource.title}</p>
                  )}
                </div>
                
                {rep.resourceId && (
                  <button
                    onClick={() => handleDeleteListing(rep.resourceId)}
                    className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95 transition-all shadow"
                  >
                    <Trash size={12} /> Remove Spam
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
