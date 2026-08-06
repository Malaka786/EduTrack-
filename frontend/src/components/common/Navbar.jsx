import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Calendar, ShieldCheck, User } from 'lucide-react';

const Navbar = ({ title = 'Dashboard' }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-30 px-6 flex items-center justify-between ml-64">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Date Display */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs font-medium text-slate-300">
          <Calendar className="w-3.5 h-3.5 text-brand-400" />
          <span>{todayStr}</span>
        </div>

        {/* Role Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-500/10 border border-brand-500/30 text-xs font-semibold text-brand-400">
          {isAdmin ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin (Teacher)</span>
            </>
          ) : (
            <>
              <User className="w-3.5 h-3.5" />
              <span>Student Account</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
