import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { KeyRound, Mail, Lock, ArrowLeft, CheckCircle, ShieldCheck } from 'lucide-react';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email Request, 2: Reset Code & New Password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [generatedCodeHint, setGeneratedCodeHint] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Please enter your email address');

    setLoading(true);
    try {
      const res = await API.post('/auth/forgot-password', { email });
      if (res.data.success) {
        toast.success('Verification code generated!');
        setGeneratedCodeHint(res.data.resetCode);
        setCode(res.data.resetCode); // Pre-fill for convenience
        setStep(2);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email address not found');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters long');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/reset-password', {
        email,
        code,
        newPassword
      });

      if (res.data.success) {
        toast.success('Password reset successfully! Please log in with your new password.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired verification code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-brand-600/10 border border-brand-500/20 text-brand-400 mx-auto flex items-center justify-center">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Reset Account Password</h1>
          <p className="text-xs text-slate-400">EduTrack Security & Access Recovery</p>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-5">
          {step === 1 ? (
            <form onSubmit={handleRequestCode} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Registered Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. student@edutrack.lk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg shadow-brand-600/30 transition-all text-xs"
              >
                {loading ? 'Generating Code...' : 'Send Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
              {generatedCodeHint && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 flex items-center gap-2 text-[11px]">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>Verification Code: <strong className="font-mono text-white tracking-widest">{generatedCodeHint}</strong></span>
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-semibold mb-1">6-Digit Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  placeholder="Enter 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full p-2.5 font-mono text-center tracking-widest text-sm bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-9 p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Confirm New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition-all text-xs"
              >
                {loading ? 'Resetting Password...' : 'Confirm & Reset Password'}
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-800 text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
