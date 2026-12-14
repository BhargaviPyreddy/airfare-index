import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Plane, Lock, User, Eye, EyeOff, ShieldCheck, KeyRound, Sparkles, LogIn } from 'lucide-react';
export const LoginPage = () => {
    const { login, quickLogin, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const from = location.state?.from?.pathname || '/';
    // If already logged in, redirect
    if (user) {
        navigate(from, { replace: true });
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);
        try {
            const res = await login(username, password);
            if (res.success) {
                navigate(from, { replace: true });
            }
            else {
                setError(res.message || 'Authentication failed');
            }
        }
        catch (err) {
            setError('An error occurred during sign in.');
        }
        finally {
            setIsSubmitting(false);
        }
    };
    const handleQuickLogin = (role) => {
        quickLogin(role);
        navigate(from, { replace: true });
    };
    return (_jsx("div", { className: "min-h-[85vh] flex items-center justify-center p-4 lg:p-8 animate-fade-in", children: _jsxs("div", { className: "relative w-full max-w-md overflow-hidden rounded-3xl bg-navy-900 border border-navy-700 shadow-2xl p-8 space-y-6", children: [_jsx("div", { className: "absolute -top-20 -right-20 w-60 h-60 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" }), _jsx("div", { className: "absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-navy-600/20 blur-3xl pointer-events-none" }), _jsxs("div", { className: "text-center space-y-2 relative z-10", children: [_jsx("div", { className: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-600 to-teal-400 p-0.5 mx-auto shadow-lg shadow-teal-500/20", children: _jsx("div", { className: "w-full h-full bg-navy-950 rounded-[14px] flex items-center justify-center", children: _jsx(Plane, { className: "w-6 h-6 text-teal-400 transform -rotate-45" }) }) }), _jsx("h2", { className: "font-display font-extrabold text-2xl text-white tracking-tight", children: "Sign In to AirIndex India" }), _jsx("p", { className: "text-xs text-slate-400", children: "Secure portal access for MoSPI analysts, researchers, and administrators" })] }), error && (_jsxs("div", { className: "p-3 rounded-xl bg-coral-500/20 border border-coral-500/40 text-coral-300 text-xs font-mono animate-slide-up flex items-center gap-2", children: [_jsx(Lock, { className: "w-4 h-4 shrink-0 text-coral-400" }), _jsx("span", { children: error })] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 relative z-10", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-400 mb-1.5 font-semibold", children: "Username" }), _jsxs("div", { className: "relative", children: [_jsx(User, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-3" }), _jsx("input", { type: "text", required: true, placeholder: "Enter username (e.g. admin or analyst)", value: username, onChange: (e) => setUsername(e.target.value), className: "w-full pl-10 pr-4 py-2.5 bg-navy-950 border border-navy-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all font-mono" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-400 mb-1.5 font-semibold", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx(Lock, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-3" }), _jsx("input", { type: showPassword ? 'text' : 'password', required: true, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", value: password, onChange: (e) => setPassword(e.target.value), className: "w-full pl-10 pr-10 py-2.5 bg-navy-950 border border-navy-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all font-mono" }), _jsx("button", { type: "button", onClick: () => setShowPassword(!showPassword), className: "absolute right-3 top-3 text-slate-400 hover:text-slate-200", children: showPassword ? _jsx(EyeOff, { className: "w-4 h-4" }) : _jsx(Eye, { className: "w-4 h-4" }) })] })] }), _jsxs("button", { type: "submit", disabled: isSubmitting, className: "w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-teal-500/20 transition-all active:scale-95 flex items-center justify-center gap-2", children: [_jsx(LogIn, { className: "w-4 h-4" }), _jsx("span", { children: "Sign In to Dashboard" })] })] }), _jsxs("div", { className: "relative flex items-center justify-center", children: [_jsx("div", { className: "border-t border-navy-800 w-full" }), _jsx("span", { className: "bg-navy-900 px-3 font-mono text-[10px] text-slate-500 uppercase shrink-0", children: "Or Demo Quick-Login" }), _jsx("div", { className: "border-t border-navy-800 w-full" })] }), _jsxs("div", { className: "space-y-2.5 relative z-10", children: [_jsxs("button", { type: "button", onClick: () => handleQuickLogin('admin'), className: "w-full p-3 rounded-xl bg-navy-950 hover:bg-navy-850 border border-navy-800 hover:border-teal-500/40 text-left transition-all group flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20", children: _jsx(ShieldCheck, { className: "w-4 h-4" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-bold text-white group-hover:text-teal-400 transition-colors", children: "Log In as Administrator" }), _jsx("p", { className: "text-[10px] text-slate-400 font-mono", children: "Full scraper controls & trigger actions (admin / admin123)" })] })] }), _jsx(Sparkles, { className: "w-4 h-4 text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity" })] }), _jsxs("button", { type: "button", onClick: () => handleQuickLogin('analyst'), className: "w-full p-3 rounded-xl bg-navy-950 hover:bg-navy-850 border border-navy-800 hover:border-teal-500/40 text-left transition-all group flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20", children: _jsx(KeyRound, { className: "w-4 h-4" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-bold text-white group-hover:text-amber-400 transition-colors", children: "Log In as Economic Analyst" }), _jsx("p", { className: "text-[10px] text-slate-400 font-mono", children: "View-only research & methodology access (analyst / analyst123)" })] })] }), _jsx(Sparkles, { className: "w-4 h-4 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" })] })] })] }) }));
};
