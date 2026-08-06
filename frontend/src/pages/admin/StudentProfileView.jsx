import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  User,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  Download,
  ArrowLeft,
  CheckCircle,
  Award,
  CreditCard,
  MessageSquare
} from 'lucide-react';

const StudentProfileView = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teacherNotes, setTeacherNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchStudentProfile();
  }, [id]);

  const fetchStudentProfile = async () => {
    try {
      const res = await API.get(`/students/${id}`);
      if (res.data.success) {
        setData(res.data);
        setTeacherNotes(res.data.student.teacherNotes || '');
      }
    } catch (err) {
      toast.error('Failed to load student profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateNotes = async () => {
    setSavingNotes(true);
    try {
      const res = await API.put(`/students/${id}`, { teacherNotes });
      if (res.data.success) {
        toast.success('Teacher feedback updated');
      }
    } catch (err) {
      toast.error('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  const downloadProgressReport = () => {
    const token = localStorage.getItem('edutrack_token');
    window.open(`${API.defaults.baseURL}/reports/student/${id}?token=${token}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="Student Profile" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  const { student, stats } = data || {};

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title={`Student Profile: ${student?.fullName}`} />

        <main className="p-8 space-y-6">
          {/* Back & Export PDF Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/admin/students')}
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Students</span>
            </button>

            <button
              onClick={downloadPDFReport}
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-600/30 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Progress Report</span>
            </button>
          </div>

          {/* Profile Overview Banner */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-2xl text-white shadow-xl shadow-brand-500/20">
                {student?.fullName?.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-extrabold text-white">{student?.fullName}</h2>
                  <Badge variant={`grade${student?.grade}`}>Grade {student?.grade}</Badge>
                  <Badge variant={student?.status}>{student?.status?.toUpperCase()}</Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Student ID: <span className="font-mono text-brand-400 font-bold">{student?.studentId}</span> | Batch: {student?.batch?.name}
                </p>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 text-center">
              <div>
                <p className="text-2xl font-bold text-emerald-400">{stats?.attendance?.percentage}%</p>
                <p className="text-xs text-slate-400">Attendance Rate</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-brand-400">{stats?.results?.length || 0}</p>
                <p className="text-xs text-slate-400">Exams Taken</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-400">{stats?.payments?.length || 0}</p>
                <p className="text-xs text-slate-400">Fee Receipts</p>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Personal & Parent Contact Card */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <User className="w-4 h-4 text-brand-400" />
                <span>Personal & Parent Details</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-slate-400">Student Phone</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{student?.phone}</p>
                </div>
                <div>
                  <p className="text-slate-400">Login Email</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{student?.user?.email}</p>
                </div>
                <div>
                  <p className="text-slate-400">Parent / Guardian Name</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{student?.parentName}</p>
                </div>
                <div>
                  <p className="text-slate-400">Parent Emergency Contact</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{student?.parentPhone}</p>
                </div>
                <div>
                  <p className="text-slate-400">Home Address</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{student?.address || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {/* Exam Results Summary Card */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                <Award className="w-4 h-4 text-brand-400" />
                <span>Exam Performance History</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/60 text-slate-400 uppercase">
                      <th className="p-3">Exam Title</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Marks</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Class Rank</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {stats?.results?.length > 0 ? (
                      stats.results.map((r) => (
                        <tr key={r._id} className="hover:bg-slate-900/40">
                          <td className="p-3 font-semibold text-white">{r.exam?.title}</td>
                          <td className="p-3 text-slate-400">
                            {r.exam?.examDate ? new Date(r.exam.examDate).toLocaleDateString('en-GB') : '-'}
                          </td>
                          <td className="p-3 font-bold text-brand-400">{r.marksObtained} / {r.exam?.totalMarks || 100}</td>
                          <td className="p-3 font-bold text-amber-400">{r.gradeLetter}</td>
                          <td className="p-3 font-semibold text-emerald-400">{r.rank ? `#${r.rank}` : '-'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-slate-500">No exam scores recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Teacher Feedback & Notes Panel */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <MessageSquare className="w-4 h-4 text-brand-400" />
              <span>Teacher Remarks & Academic Feedback</span>
            </h3>

            <div className="space-y-4">
              <textarea
                rows="3"
                value={teacherNotes}
                onChange={(e) => setTeacherNotes(e.target.value)}
                placeholder="Enter personal feedback for student / parent review..."
                className="w-full p-3 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              ></textarea>

              <div className="flex justify-end">
                <button
                  onClick={handleUpdateNotes}
                  disabled={savingNotes}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all"
                >
                  {savingNotes ? 'Saving...' : 'Save Feedback'}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentProfileView;
