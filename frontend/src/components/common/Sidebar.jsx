import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  FileText,
  Bell,
  BarChart3,
  Award,
  HelpCircle,
  Layers,
  LogOut,
  Sparkles,
  TrendingUp
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  const adminNav = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Batches', path: '/admin/batches', icon: BookOpen },
    { name: 'Attendance', path: '/admin/attendance', icon: CalendarCheck },
    { name: 'Fee Management', path: '/admin/fees', icon: CreditCard },
    { name: 'Exams & Ranks', path: '/admin/exams', icon: GraduationCap },
    { name: 'Quiz Studio', path: '/admin/quizzes', icon: HelpCircle },
    { name: 'Question Bank', path: '/admin/question-bank', icon: Layers },
    { name: 'Study Materials', path: '/admin/materials', icon: FileText },
    { name: 'Notices', path: '/admin/notices', icon: Bell },
    { name: 'Reports Hub', path: '/admin/reports', icon: BarChart3 }
  ];

  const studentNav = [
    { name: 'My Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'My Profile', path: '/student/profile', icon: Users },
    { name: 'Online Quizzes', path: '/student/quizzes', icon: HelpCircle },
    { name: 'My Exams & Ranks', path: '/student/exams', icon: Award },
    { name: 'Performance Analytics', path: '/student/performance', icon: TrendingUp },
    { name: 'Study Materials', path: '/student/materials', icon: FileText },
    { name: 'Payment History', path: '/student/payments', icon: CreditCard },
    { name: 'Contact Teacher', path: '/student/contact', icon: Sparkles }
  ];

  const navItems = isAdmin ? adminNav : studentNav;

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800/80 flex flex-col h-screen fixed left-0 top-0 z-40">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">EduTrack</h1>
          <p className="text-xs text-brand-400 font-semibold uppercase tracking-wider">O/L Tuition System</p>
        </div>
      </div>

      {/* User Role Tag */}
      <div className="px-6 py-4 border-b border-slate-800/60 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-brand-400">
            {isAdmin ? 'T' : (user?.studentProfile?.fullName?.charAt(0) || 'S')}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate">
              {isAdmin ? 'Admin (Teacher)' : (user?.studentProfile?.fullName || 'Student')}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {isAdmin ? user?.email : `ID: ${user?.studentProfile?.studentId || 'N/A'}`}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Main Navigation</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Logout */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
