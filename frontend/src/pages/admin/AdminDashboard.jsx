import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import {
  Users,
  GraduationCap,
  DollarSign,
  Calendar,
  AlertCircle,
  TrendingUp,
  Bell,
  Award,
  HelpCircle,
  BarChart3
} from 'lucide-react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line as LineChart, Bar as BarChart, Doughnut as DoughnutChart } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await API.get('/reports/dashboard');
      if (res.data.success) {
        setData(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex bg-slate-950 min-h-screen">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="Admin Mathematics Dashboard" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  // 1. Monthly Income Chart Data
  const incomeChartData = {
    labels: data?.incomeTrend?.map(i => i.month) || [],
    datasets: [
      {
        label: 'Monthly Revenue (LKR)',
        data: data?.incomeTrend?.map(i => i.amount) || [],
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  // 2. Student Growth Chart Data
  const studentGrowthData = {
    labels: data?.studentGrowthTrend?.map(g => g.month) || [],
    datasets: [
      {
        label: 'Enrolled Students',
        data: data?.studentGrowthTrend?.map(g => g.students) || [],
        backgroundColor: '#8b5cf6',
        borderRadius: 6
      }
    ]
  };

  // 3. Attendance Chart Data
  const attendanceDoughnutData = {
    labels: ['Present', 'Late', 'Absent'],
    datasets: [
      {
        data: [
          data?.attendanceStats?.present || 0,
          data?.attendanceStats?.late || 0,
          data?.attendanceStats?.absent || 0
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 0
      }
    ]
  };

  // 4. Exam Performance Data
  const examPerformanceData = {
    labels: ['Class Average Mark', 'Pass Rate (%)'],
    datasets: [
      {
        label: 'Exam Metrics',
        data: [
          data?.examPerformance?.avgExamMark || 0,
          data?.examPerformance?.passPercentage || 0
        ],
        backgroundColor: ['#3b82f6', '#10b981'],
        borderRadius: 8
      }
    ]
  };

  // 5. Quiz Participation Data
  const quizParticipationData = {
    labels: ['Attempts Logged', 'Overall Accuracy (%)'],
    datasets: [
      {
        label: 'Quiz Activity',
        data: [
          data?.quizParticipation?.totalAttempts || 0,
          data?.quizParticipation?.accuracy || 0
        ],
        backgroundColor: ['#f59e0b', '#ec4899'],
        borderRadius: 8
      }
    ]
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Mathematics Tuition Admin Dashboard" />

        <main className="p-8 space-y-8">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Students"
              value={data?.totalStudents || 0}
              subtitle="Active Enrolled"
              icon={Users}
              color="brand"
            />
            <StatCard
              title="Grade Breakdown"
              value={`G9: ${data?.grade9Count} | G10: ${data?.grade10Count} | G11: ${data?.grade11Count}`}
              subtitle="Mathematics Grade Levels"
              icon={GraduationCap}
              color="indigo"
            />
            <StatCard
              title="Monthly Income"
              value={`Rs. ${(data?.monthlyIncome || 0).toLocaleString()}`}
              subtitle="Current Month Revenue"
              icon={DollarSign}
              color="emerald"
            />
            <StatCard
              title="Pending Payments"
              value={data?.pendingCount || 0}
              subtitle="Students Pending Fee"
              icon={AlertCircle}
              color="amber"
            />
          </div>

          {/* 5 Interactive Charts Grid */}
          <div className="space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-400" />
              <span>Tuition Analytics & Statistics Charts</span>
            </h3>

            {/* Row 1: Monthly Income & Student Growth */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 1. Monthly Income */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">1. Monthly Income Trend</h4>
                    <p className="text-xs text-slate-400">Total tuition fee revenues recorded per month</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="h-56">
                  <LineChart data={incomeChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>

              {/* 2. Student Growth */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">2. Student Growth Rate</h4>
                    <p className="text-xs text-slate-400">Monthly new student enrollments</p>
                  </div>
                  <Users className="w-5 h-5 text-purple-400" />
                </div>
                <div className="h-56">
                  <BarChart data={studentGrowthData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>

            {/* Row 2: Attendance, Exam Performance, Quiz Participation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 3. Attendance Breakdown */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">3. Attendance Ratio</h4>
                  <p className="text-xs text-slate-400 mb-4">Overall student presence</p>
                  <div className="h-44 flex items-center justify-center">
                    <DoughnutChart data={attendanceDoughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800 text-center text-xs">
                  <div>
                    <p className="text-emerald-400 font-bold">{data?.attendanceStats?.present}</p>
                    <p className="text-slate-400 text-[10px]">Present</p>
                  </div>
                  <div>
                    <p className="text-amber-400 font-bold">{data?.attendanceStats?.late}</p>
                    <p className="text-slate-400 text-[10px]">Late</p>
                  </div>
                  <div>
                    <p className="text-rose-400 font-bold">{data?.attendanceStats?.absent}</p>
                    <p className="text-slate-400 text-[10px]">Absent</p>
                  </div>
                </div>
              </div>

              {/* 4. Exam Performance */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-white">4. Exam Performance</h4>
                    <Award className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-xs text-slate-400 mb-4">Class average mark vs Pass rate</p>
                  <div className="h-44">
                    <BarChart data={examPerformanceData} options={{ responsive: true, maintainAspectRatio: false }} />
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 text-xs flex justify-between text-slate-300">
                  <span>Class Average: <strong className="text-blue-400">{data?.examPerformance?.avgExamMark || 0}</strong></span>
                  <span>Pass Rate: <strong className="text-emerald-400">{data?.examPerformance?.passPercentage || 0}%</strong></span>
                </div>
              </div>

              {/* 5. Quiz Participation */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-white">5. Quiz Participation</h4>
                    <HelpCircle className="w-4 h-4 text-pink-400" />
                  </div>
                  <p className="text-xs text-slate-400 mb-4">Total attempts & student accuracy</p>
                  <div className="h-44">
                    <BarChart data={quizParticipationData} options={{ responsive: true, maintainAspectRatio: false }} />
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 text-xs flex justify-between text-slate-300">
                  <span>Attempts: <strong className="text-amber-400">{data?.quizParticipation?.totalAttempts || 0}</strong></span>
                  <span>Accuracy: <strong className="text-pink-400">{data?.quizParticipation?.accuracy || 0}%</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Lists: Upcoming Exams & Recent Notices */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
            {/* Upcoming Exams */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Upcoming Mathematics Exams</h3>
                </div>
              </div>

              <div className="space-y-3">
                {data?.upcomingExams?.length > 0 ? (
                  data.upcomingExams.map((exam) => (
                    <div key={exam._id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-white">{exam.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">Batch: {exam.batch?.name || 'All'}</p>
                      </div>
                      <Badge variant={`grade${exam.grade}`}>Grade {exam.grade}</Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">No upcoming exams scheduled.</p>
                )}
              </div>
            </div>

            {/* Recent Notices */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                    <Bell className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Recent Class Notices</h3>
                </div>
              </div>

              <div className="space-y-3">
                {data?.recentNotices?.length > 0 ? (
                  data.recentNotices.map((notice) => (
                    <div key={notice._id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold text-white">{notice.title}</h4>
                        <Badge variant={notice.priority}>{notice.priority}</Badge>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">{notice.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">No announcements broadcasted.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
