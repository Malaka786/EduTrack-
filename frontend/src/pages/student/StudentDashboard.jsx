import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import { Award, CalendarCheck, CreditCard, Bell, GraduationCap, Download, Clock, Calendar } from 'lucide-react';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentDashboard();
  }, []);

  const fetchStudentDashboard = async () => {
    try {
      const res = await API.get('/students/me/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load student dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadProgressReport = () => {
    if (!data?.student?._id) return;
    const token = localStorage.getItem('edutrack_token');
    window.open(`${API.defaults.baseURL}/reports/student/${data.student._id}?token=${token}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="Student Portal" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  const { student, stats, notices, upcomingExams } = data || {};

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title={`Welcome back, ${student?.fullName}!`} />

        <main className="p-8 space-y-8">
          {/* Welcome Banner with Download PDF Button */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center font-bold text-xl text-white shadow-xl shadow-brand-500/20">
                {student?.fullName?.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-white">{student?.fullName}</h2>
                  <Badge variant={`grade${student?.grade}`}>Grade {student?.grade}</Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Student ID: <span className="font-mono text-brand-400 font-bold">{student?.studentId}</span> | Batch: {student?.batch?.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={downloadProgressReport}
                className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-brand-600/20 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download Progress Report (PDF)</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Attendance Record"
              value={`${stats?.attendance?.percentage}%`}
              subtitle={`${stats?.attendance?.present} Present | ${stats?.attendance?.absent} Absent`}
              icon={CalendarCheck}
              color="emerald"
            />
            <StatCard
              title="Latest Rank"
              value={stats?.latestRank ? `#${stats.latestRank}` : 'N/A'}
              subtitle="Class Standing"
              icon={Award}
              color="brand"
            />
            <StatCard
              title="Current Month Fee"
              value={stats?.feeStatus === 'paid' ? 'Paid ✓' : 'Pending'}
              subtitle={student?.batch ? `Rs. ${student.batch.monthlyFee}` : ''}
              icon={CreditCard}
              color={stats?.feeStatus === 'paid' ? 'emerald' : 'amber'}
            />
          </div>

          {/* Upcoming Exams Notification Section */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">Upcoming Batch Exams</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingExams?.length > 0 ? (
                upcomingExams.map((exam) => (
                  <div key={exam._id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                        {exam.batchName}
                      </span>
                      <h4 className="text-sm font-bold text-white pt-1">{exam.title}</h4>
                      <p className="text-xs text-slate-400 flex items-center gap-2">
                        <span>📅 {exam.formattedDate}</span>
                        <span>⏰ {exam.formattedTime}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{exam.daysRemaining} Days Left</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 p-6 text-center text-slate-500 text-xs">
                  No upcoming batch exams scheduled at present.
                </div>
              )}
            </div>
          </div>

          {/* Teacher Feedback & Class Announcements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Class Announcements */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <Bell className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">Class Announcements</h3>
              </div>

              <div className="space-y-3">
                {notices?.length > 0 ? (
                  notices.map((notice) => (
                    <div key={notice._id} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold text-white">{notice.title}</h4>
                        <Badge variant={notice.priority}>{notice.priority}</Badge>
                      </div>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">{notice.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">No announcements broadcasted.</p>
                )}
              </div>
            </div>

            {/* Teacher Remarks */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Teacher's Feedback & Remarks</h3>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <p className="text-xs text-slate-300 italic">
                    "{student?.teacherNotes || 'Consistently attentive and responsive in class tutorials.'}"
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 text-xs text-slate-500">
                Contact Teacher for academic queries.
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
