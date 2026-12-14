import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
export const StatCard = ({ title, value, subtitle, change, changeLabel = 'vs base period', icon: Icon, variant = 'default', isFlashing = false, }) => {
    const getBorderColor = () => {
        if (variant === 'emerald')
            return 'border-emerald-500/30 hover:border-emerald-500/50';
        if (variant === 'crimson')
            return 'border-crimson-500/30 hover:border-crimson-500/50';
        if (variant === 'amber')
            return 'border-amber-500/30 hover:border-amber-500/50';
        if (variant === 'indigo')
            return 'border-indigo-500/30 hover:border-indigo-500/50';
        return 'border-white/[0.08] hover:border-white/[0.15]';
    };
    const getIconBg = () => {
        if (variant === 'emerald')
            return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
        if (variant === 'crimson')
            return 'bg-crimson-500/10 text-crimson-400 border border-crimson-500/20';
        if (variant === 'amber')
            return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
        if (variant === 'indigo')
            return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
        return 'bg-obsidian-800 text-slate-300 border border-white/[0.06]';
    };
    const renderTrendBadge = () => {
        if (change === undefined)
            return null;
        const isPositive = change > 0;
        const isNegative = change < 0;
        return (_jsxs("div", { className: `inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold font-mono ${isPositive
                ? 'bg-crimson-500/10 text-crimson-400 border border-crimson-500/20'
                : isNegative
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-slate-800 text-slate-400'}`, children: [isPositive ? _jsx(TrendingUp, { className: "w-3 h-3" }) : isNegative ? _jsx(TrendingDown, { className: "w-3 h-3" }) : _jsx(Minus, { className: "w-3 h-3" }), _jsx("span", { children: isPositive ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%` })] }));
    };
    return (_jsx("div", { className: `relative p-5 rounded-2xl bg-obsidian-900 border ${getBorderColor()} shadow-card-elevated transition-all duration-300 ${isFlashing ? 'ring-2 ring-emerald-400 animate-tick-green' : ''}`, children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400", children: title }), _jsxs("div", { className: "flex items-baseline gap-2.5 mt-2", children: [_jsx("h3", { className: "font-display font-bold text-2xl lg:text-3xl text-white tracking-tight", children: value }), renderTrendBadge()] }), subtitle && (_jsx("p", { className: "text-xs text-slate-400 mt-1 font-sans", children: subtitle })), change !== undefined && (_jsx("p", { className: "text-[11px] text-slate-400 mt-1 font-mono", children: changeLabel }))] }), Icon && (_jsx("div", { className: `p-3 rounded-xl ${getIconBg()} shrink-0`, children: _jsx(Icon, { className: "w-5 h-5" }) }))] }) }));
};
