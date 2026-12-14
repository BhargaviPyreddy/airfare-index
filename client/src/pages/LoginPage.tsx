import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Plane, Lock, User, Eye, EyeOff, ShieldCheck, KeyRound, Sparkles, LogIn } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, quickLogin, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/';

  // If already logged in, redirect
  if (user) {
    navigate(from, { replace: true });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await login(username, password);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.message || 'Authentication failed');
      }
    } catch (err) {
      setError('An error occurred during sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = (role: 'admin' | 'analyst') => {
    quickLogin(role);
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 lg:p-8 animate-fade-in">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-navy-900 border border-navy-700 shadow-2xl p-8 space-y-6">
        {/* Glow backdrop behind form */}
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-teal-500/10 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-navy-600/20 blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="text-center space-y-2 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-600 to-teal-400 p-0.5 mx-auto shadow-lg shadow-teal-500/20">
            <div className="w-full h-full bg-navy-950 rounded-[14px] flex items-center justify-center">
              <Plane className="w-6 h-6 text-teal-400 transform -rotate-45" />
            </div>
          </div>

          <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">
            Sign In to AirIndex India
          </h2>
          <p className="text-xs text-slate-400">
            Secure portal access for MoSPI analysts, researchers, and administrators
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-xl bg-coral-500/20 border border-coral-500/40 text-coral-300 text-xs font-mono animate-slide-up flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0 text-coral-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5 font-semibold">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder="Enter username (e.g. admin or analyst)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-navy-950 border border-navy-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5 font-semibold">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-navy-950 border border-navy-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-teal-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Dashboard</span>
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-navy-800 w-full"></div>
          <span className="bg-navy-900 px-3 font-mono text-[10px] text-slate-500 uppercase shrink-0">
            Or Demo Quick-Login
          </span>
          <div className="border-t border-navy-800 w-full"></div>
        </div>

        {/* Quick Demo Login Cards */}
        <div className="space-y-2.5 relative z-10">
          <button
            type="button"
            onClick={() => handleQuickLogin('admin')}
            className="w-full p-3 rounded-xl bg-navy-950 hover:bg-navy-850 border border-navy-800 hover:border-teal-500/40 text-left transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-teal-400 transition-colors">
                  Log In as Administrator
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  Full scraper controls & trigger actions (admin / admin123)
                </p>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            type="button"
            onClick={() => handleQuickLogin('analyst')}
            className="w-full p-3 rounded-xl bg-navy-950 hover:bg-navy-850 border border-navy-800 hover:border-teal-500/40 text-left transition-all group flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                  Log In as Economic Analyst
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  View-only research & methodology access (analyst / analyst123)
                </p>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </div>
    </div>
  );
};
