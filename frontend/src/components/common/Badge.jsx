import React from 'react';

const Badge = ({ children, variant = 'default', size = 'md' }) => {
  const variants = {
    active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    inactive: 'bg-slate-700/50 text-slate-400 border-slate-600',
    present: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    late: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    absent: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    paid: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    pending: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    grade9: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    grade10: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    grade11: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    important: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    normal: 'bg-slate-700/50 text-slate-300 border-slate-600',
    default: 'bg-slate-700/50 text-slate-300 border-slate-600'
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm'
  };

  return (
    <span className={`inline-flex items-center font-medium border rounded-full ${variants[variant] || variants.default} ${sizes[size]}`}>
      {children}
    </span>
  );
};

export default Badge;
