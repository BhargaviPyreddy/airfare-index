import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { ShieldAlert, LogIn } from 'lucide-react';
export const ProtectedRoute = ({ children, requireAdmin = false, }) => {
    const { user, isAuthenticated, isAdmin } = useAuth();
    const location = useLocation();
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/login", state: { from: location }, replace: true });
    }
    if (requireAdmin && !isAdmin) {
        return (_jsxs("div", { className: "p-8 max-w-2xl mx-auto my-12 text-center space-y-4 bg-navy-900 border border-navy-700 rounded-3xl shadow-2xl animate-fade-in", children: [_jsx("div", { className: "w-12 h-12 rounded-2xl bg-coral-500/20 text-coral-400 border border-coral-500/30 flex items-center justify-center mx-auto", children: _jsx(ShieldAlert, { className: "w-6 h-6" }) }), _jsx("h3", { className: "font-display font-extrabold text-2xl text-white", children: "Administrator Access Required" }), _jsxs("p", { className: "text-xs text-slate-400 max-w-md mx-auto leading-relaxed", children: ["You are currently logged in as ", _jsxs("strong", { className: "text-slate-200", children: [user?.name, " (", user?.role, ")"] }), ". Accessing the Scraper Health & Control Panel requires System Administrator credentials."] }), _jsx("div", { className: "pt-2 flex justify-center gap-3", children: _jsxs(Link, { to: "/login", className: "px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-teal-500/20", children: [_jsx(LogIn, { className: "w-4 h-4" }), _jsx("span", { children: "Switch to Admin Account" })] }) })] }));
    }
    return _jsx(_Fragment, { children: children });
};
