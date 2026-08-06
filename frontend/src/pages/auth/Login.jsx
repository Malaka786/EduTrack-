import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Lock, User, ArrowRight, ShieldCheck, GraduationCap } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    const success = await login(email, password);
    setLoading(false);

    if (success) {
      navigate('/admin/dashboard');
    }
  };

  const setDemoAdmin = () => {
    setEmail('admin@edutrack.lk');
    setPassword('admin123');
  };

  const setDemoStudent = () => {
    setEmail('STU1001');
    setPassword('student123');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-600 mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">EduTrack</h1>
          <p className="text-sm text-slate-400 mt-1">O/L Tuition Management System</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800">
          <h2 className="text-xl font-bold text-white mb-2">Sign In to Your Account</h2>
          <p className="text-xs text-slate-400 mb-6">Enter your email or Student ID to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Email / Student ID
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@edutrack.lk or STU1001"
                  className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs text-brand-400 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 group mt-6"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Quick Demo Login Triggers */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center mb-3">
              Quick Demo Fill
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={setDemoAdmin}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-950 hover:bg-slate-800 text-xs font-medium text-brand-400 rounded-xl border border-slate-800 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Demo</span>
              </button>
              <button
                type="button"
                onClick={setDemoStudent}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-950 hover:bg-slate-800 text-xs font-medium text-emerald-400 rounded-xl border border-slate-800 transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student Demo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
