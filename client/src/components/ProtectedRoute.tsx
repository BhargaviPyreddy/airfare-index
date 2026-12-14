import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { ShieldAlert, LogIn, Lock } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAdmin = false,
}) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="p-8 max-w-2xl mx-auto my-12 text-center space-y-4 bg-navy-900 border border-navy-700 rounded-3xl shadow-2xl animate-fade-in">
        <div className="w-12 h-12 rounded-2xl bg-coral-500/20 text-coral-400 border border-coral-500/30 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h3 className="font-display font-extrabold text-2xl text-white">
          Administrator Access Required
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          You are currently logged in as <strong className="text-slate-200">{user?.name} ({user?.role})</strong>. Accessing the Scraper Health & Control Panel requires System Administrator credentials.
        </p>

        <div className="pt-2 flex justify-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-teal-500/20"
          >
            <LogIn className="w-4 h-4" />
            <span>Switch to Admin Account</span>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
