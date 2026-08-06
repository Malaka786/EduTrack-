import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Camera,
  Lock,
  CalendarCheck,
  Award,
  Crown,
  Target,
  TrendingUp,
  Edit,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles
} from 'lucide-react';

const StudentProfile = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals & Forms
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    phone: '',
    email: '',
    address: '',
    profilePicture: ''
  });

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get('/students/me/profile');
      if (res.data.success) {
        setData(res.data);
        setEditForm({
          phone: res.data.profile.phone || '',
          email: res.data.profile.email || '',
          address: res.data.profile.address || '',
          profilePicture: res.data.profile.profilePicture || ''
        });
      }
    } catch (err) {
      toast.error('Failed to load student profile details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await API.put('/students/me/profile', editForm);
      if (res.data.success) {
        toast.success('Personal information updated!');
        setIsEditModalOpen(false);
        fetchProfile();
      }
    } catch (err) {
      toast.error('Failed to update personal profile');
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }

    setActionLoading(true);
    try {
      const res = await API.post('/auth/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword
      });

      if (res.data.success) {
        toast.success('Password changed successfully!');
        setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setActionLoading(false);
    }
  };

  const getBadgeIcon = (iconName) => {
    switch (iconName) {
      case 'CalendarCheck': return <CalendarCheck className="w-6 h-6" />;
      case 'Award': return <Award className="w-6 h-6" />;
      case 'Crown': return <Crown className="w-6 h-6" />;
      case 'Target': return <Target className="w-6 h-6" />;
      case 'TrendingUp': return <TrendingUp className="w-6 h-6" />;
      default: return <Sparkles className="w-6 h-6" />;
    }
  };

  if (loading || !data) {
    return (
      <div className="flex bg-slate-950 min-h-screen">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="Student Account Profile" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  const { profile, attendanceCalendar, attendanceStats, badges } = data;

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Student Profile & Performance Hub" />

        <main className="p-8 space-y-6 max-w-6xl mx-auto">
          {/* Header Identity Card */}
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="relative group">
                <div className="w-20 h-20 rounded-2xl bg-slate-800 border-2 border-brand-500/40 overflow-hidden flex items-center justify-center font-bold text-2xl text-brand-400">
                  {profile.profilePicture ? (
                    <img src={profile.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{profile.fullName.charAt(0)}</span>
                  )}
                </div>
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="absolute -bottom-1 -right-1 p-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl shadow border border-slate-900"
                  title="Upload / Edit Profile Picture"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold text-white">{profile.fullName}</h2>
                  <Badge variant={`grade${profile.grade}`}>Grade {profile.grade}</Badge>
                </div>
                <p className="text-xs text-slate-400">ID: <strong className="font-mono text-brand-400">{profile.studentId}</strong> | Batch: {profile.batchName}</p>
                <p className="text-xs text-slate-400">{profile.email}</p>
              </div>
            </div>

            <button
              onClick={() => setIsEditModalOpen(true)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs flex items-center gap-2 border border-slate-700 transition-all"
            >
              <Edit className="w-4 h-4 text-brand-400" />
              <span>Edit Personal Details</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Personal Information & Change Password */}
            <div className="space-y-6">
              {/* Personal Information */}
              <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-400" />
                  <span>Personal Information</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-3 text-slate-300">
                    <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                    <span><strong>Phone:</strong> {profile.phone || 'Not set'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <span><strong>Email:</strong> {profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                    <span><strong>Address:</strong> {profile.address || 'No address registered'}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-slate-400 space-y-1">
                    <p>Parent Name: <strong className="text-white">{profile.parentName}</strong></p>
                    <p>Parent Phone: <strong className="text-white">{profile.parentPhone}</strong></p>
                  </div>
                </div>
              </div>

              {/* Change Password Card */}
              <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Security & Password</span>
                </h3>

                <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Current Password *</label>
                    <input
                      type="password"
                      required
                      value={passForm.currentPassword}
                      onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">New Password *</label>
                    <input
                      type="password"
                      required
                      value={passForm.newPassword}
                      onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Confirm New Password *</label>
                    <input
                      type="password"
                      required
                      value={passForm.confirmPassword}
                      onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-brand-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg shadow-brand-600/30 transition-all text-xs"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Attendance Calendar & Achievement Badges */}
            <div className="lg:col-span-2 space-y-6">
              {/* Achievement Badges Section */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Academic Achievement Badges</span>
                  </h3>
                  <span className="text-xs text-brand-400 font-semibold">
                    {badges.filter(b => b.unlocked).length} / {badges.length} Unlocked
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {badges.map((b) => (
                    <div
                      key={b.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                        b.unlocked
                          ? 'bg-brand-500/10 border-brand-500/40 text-white shadow-lg shadow-brand-500/10'
                          : 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className={`p-2.5 rounded-xl ${b.unlocked ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-500'}`}>
                            {getBadgeIcon(b.icon)}
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            b.unlocked ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {b.unlocked ? 'Unlocked' : 'Locked'}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white mt-1">{b.title}</h4>
                        <p className="text-[11px] text-slate-400 leading-snug">{b.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance Calendar Display */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4 text-emerald-400" />
                      <span>Class Attendance Calendar Log</span>
                    </h3>
                    <p className="text-xs text-slate-400">Recorded attendance entries for tuition sessions</p>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle className="w-3.5 h-3.5" /> Present ({attendanceStats.present})
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-400">
                      <Clock className="w-3.5 h-3.5" /> Late ({attendanceStats.late})
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-400">
                      <XCircle className="w-3.5 h-3.5" /> Absent ({attendanceStats.absent})
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-800 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                        <th className="p-3">Session Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {attendanceCalendar.length > 0 ? (
                        attendanceCalendar.map((a) => (
                          <tr key={a._id} className="hover:bg-slate-900/50">
                            <td className="p-3 font-semibold text-white">
                              {new Date(a.date).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="p-3">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                a.status === 'present'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : a.status === 'late'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}>
                                {a.status}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400">{a.remarks || '-'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="p-6 text-center text-slate-500">No attendance records logged yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Personal Information Modal */}
          <Modal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            title="Edit Personal Information"
          >
            <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Profile Picture URL (or Avatar Image Link)</label>
                <input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={editForm.profilePicture}
                  onChange={(e) => setEditForm({ ...editForm, profilePicture: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Phone Number *</label>
                <input
                  type="text"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Residential Address</label>
                <textarea
                  rows="2"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  placeholder="Street address, City"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default StudentProfile;
