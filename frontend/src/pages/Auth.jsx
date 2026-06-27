import React, { useState } from 'react';
import { Mail, Lock, User, GraduationCap, Sparkles, Building, AlertCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('1st Year');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Frontend validations
    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    if (!isLogin && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const bodyPayload = isLogin 
        ? { email, password } 
        : { email, password, name, department, academicYear };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please check your credentials.');
      } else {
        onLogin(data.user, data.token);
      }
    } catch (err) {
      setError('Server connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 relative">
      {/* Decorative Blur glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-ice rounded-full blur-[150px] opacity-10 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[150px] opacity-10 pointer-events-none"></div>

      <div className="w-full max-w-md">
        
        {/* Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue bg-opacity-40 border border-brand-ice border-opacity-25 text-brand-light text-xs font-semibold mb-4 animate-float">
            <Sparkles size={12} className="text-brand-ice" />
            Borrow. Share. Help. Repeat.
          </div>
          <h2 className="text-3xl font-extrabold text-white">College<span className="text-brand-ice">Share</span></h2>
          <p className="text-xs text-slate-400 mt-2">Verified Student Resource Exchange Network</p>
        </div>

        {/* Card Form */}
        <GlassCard className="shadow-glass-glow border border-brand-ice border-opacity-35">
          <div className="flex border-b border-brand-blue border-opacity-40 pb-4 mb-6">
            <button
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 text-center font-bold text-sm transition-colors ${isLogin ? 'text-brand-light font-extrabold' : 'text-slate-400 hover:text-white'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 text-center font-bold text-sm transition-colors ${!isLogin ? 'text-brand-light font-extrabold' : 'text-slate-400 hover:text-white'}`}
            >
              Register Account
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500 bg-opacity-15 border border-red-500 border-opacity-30 flex items-start gap-2.5 text-xs text-red-400">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Name - only during register */}
            {!isLogin && (
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs"
                  />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">College Email</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@collegeshare.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs"
                />
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              </div>
            </div>

            {/* Department - Register only */}
            {!isLogin && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. CSE, ECE"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl glass-input text-xs"
                    />
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Academic Year</label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-xs cursor-pointer"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs"
                />
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              </div>
              {!isLogin && (
                <span className="text-[10px] text-slate-500 mt-1 block">Minimum 8 characters.</span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-4 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold text-sm transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </GlassCard>

        {isLogin && (
          <div className="text-center mt-5">
            <button 
              onClick={() => setError('Contact administration at admin@collegeshare.edu to reset your password.')}
              className="text-xs text-brand-ice hover:underline font-medium"
            >
              Forgot Password?
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
