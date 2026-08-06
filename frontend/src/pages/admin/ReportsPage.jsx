import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';
import {
  FileText,
  Download,
  Printer,
  Users,
  Calendar,
  CreditCard,
  Crown,
  Search
} from 'lucide-react';

const ReportsPage = () => {
  const [batches, setBatches] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('August');
  const [selectedYear, setSelectedYear] = useState(2026);
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [leaderboardSearch, setLeaderboardSearch] = useState('');

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  useEffect(() => {
    fetchBatches();
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExam) {
      fetchLeaderboard(selectedExam);
    }
  }, [selectedExam]);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success && res.data.batches.length > 0) {
        setBatches(res.data.batches);
        setSelectedBatch(res.data.batches[0]._id);
      }
    } catch (err) {}
  };

  const fetchExams = async () => {
    try {
      const res = await API.get('/exams');
      if (res.data.success && res.data.exams.length > 0) {
        setExams(res.data.exams);
        setSelectedExam(res.data.exams[0]._id);
      }
    } catch (err) {}
  };

  const fetchLeaderboard = async (examId) => {
    try {
      const res = await API.get(`/exams/${examId}`);
      if (res.data.success && res.data.exam) {
        setLeaderboardData({
          stats: res.data.stats || {},
          results: res.data.exam.results || []
        });
      }
    } catch (err) {
      console.error('Failed to fetch exam leaderboard', err);
    }
  };

  const generateReport = (type) => {
    const token = localStorage.getItem('edutrack_token');
    let url = `${API.defaults.baseURL}/reports/${type}?token=${token}&month=${selectedMonth}&year=${selectedYear}`;
    if (selectedBatch) {
      url += `&batchId=${selectedBatch}`;
    }
    window.open(url, '_blank');
  };

  // Filtered Top 5 / Results
  const top5List = leaderboardData?.results
    ?.slice()
    .sort((a, b) => b.marksObtained - a.marksObtained)
    .filter(r => 
      !leaderboardSearch || 
      (r.student && r.student.fullName.toLowerCase().includes(leaderboardSearch.toLowerCase())) ||
      (r.student && r.student.studentId.toLowerCase().includes(leaderboardSearch.toLowerCase()))
    )
    .slice(0, 5) || [];

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Mathematics PDF Reports & Leaderboard Hub" />

        <main className="p-8 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">System Reports & Class Leaderboard</h2>
              <p className="text-xs text-slate-400">Generate formatted PDF exports and inspect student performance leaderboards</p>
            </div>
          </div>

          {/* Section 1: Interactive Leaderboard */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <span>Mathematics Exam Leaderboard</span>
                </h3>
                <p className="text-xs text-slate-400">Class rankings, highest, lowest, average marks, and pass percentage</p>
              </div>

              {/* Filters for Leaderboard */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search student..."
                    value={leaderboardSearch}
                    onChange={(e) => setLeaderboardSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>

                <select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  <option value="">Select Exam</option>
                  {exams.map((ex) => (
                    <option key={ex._id} value={ex._id}>{ex.title} (G{ex.grade})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Leaderboard Key Stat Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <p className="text-[11px] font-semibold uppercase text-emerald-300">Highest Mark</p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {leaderboardData?.stats?.highest || 0}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                <p className="text-[11px] font-semibold uppercase text-rose-300">Lowest Mark</p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {leaderboardData?.stats?.lowest || 0}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-400">
                <p className="text-[11px] font-semibold uppercase text-brand-300">Average Mark</p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {leaderboardData?.stats?.average || 0}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <p className="text-[11px] font-semibold uppercase text-amber-300">Pass Percentage</p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {leaderboardData?.stats?.passPercentage || 0}%
                </p>
              </div>
            </div>

            {/* Top 5 Students Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Top 5 Students Leaderboard Roster</h4>
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                      <th className="p-3">Rank</th>
                      <th className="p-3">Student ID</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Marks Obtained</th>
                      <th className="p-3">Grade Letter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {top5List.length > 0 ? (
                      top5List.map((res, index) => (
                        <tr key={res._id || index} className="hover:bg-slate-900/40">
                          <td className="p-3 font-extrabold">
                            <span className={`px-2.5 py-1 rounded-full text-xs flex items-center gap-1 w-fit ${
                              index === 0 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                              index === 1 ? 'bg-slate-300/20 text-slate-200 border border-slate-300/40' :
                              index === 2 ? 'bg-amber-700/20 text-amber-500 border border-amber-700/40' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {index === 0 && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                              #{index + 1}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-brand-400 font-semibold">{res.student ? res.student.studentId : 'STU-N/A'}</td>
                          <td className="p-3 font-bold text-white">{res.student ? res.student.fullName : 'Student'}</td>
                          <td className="p-3 font-extrabold text-emerald-400">{res.marksObtained}</td>
                          <td className="p-3">
                            <Badge variant={`grade${res.gradeLetter === 'A' ? '11' : res.gradeLetter === 'B' ? '10' : '9'}`}>
                              {res.gradeLetter || 'A'}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-slate-500">
                          No results available for this evaluation. Select another exam.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section 2: PDF Export Actions */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-400" />
              <span>Official PDF Report Exporters</span>
            </h3>

            {/* Filter Controls */}
            <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-wrap items-center gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Select Batch Filter</label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  <option value="">All Batches</option>
                  {batches.map((b) => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Target Month</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  {months.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Target Year</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>
              </div>
            </div>

            {/* Report Action Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 1. Student Roster Report */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex items-start justify-between">
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 w-fit">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">Students Roster PDF</h3>
                  <p className="text-xs text-slate-400">Complete list of enrolled mathematics students, contacts, and statuses.</p>
                </div>
                <button
                  onClick={() => generateReport('students')}
                  className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export PDF</span>
                </button>
              </div>

              {/* 2. Attendance Summary Report */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex items-start justify-between">
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">Attendance Breakdown PDF</h3>
                  <p className="text-xs text-slate-400">Detailed student attendance log for selected batch & month.</p>
                </div>
                <button
                  onClick={() => generateReport('attendance')}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export PDF</span>
                </button>
              </div>

              {/* 3. Fee Payments & Ledger Report */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex items-start justify-between">
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 w-fit">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">Fee Payments Ledger PDF</h3>
                  <p className="text-xs text-slate-400">Summary of paid vs pending student tuition fees for the month.</p>
                </div>
                <button
                  onClick={() => generateReport('payments')}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-amber-600/30 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export PDF</span>
                </button>
              </div>

              {/* 4. Income Statement PDF */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 flex items-start justify-between">
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 w-fit">
                    <Printer className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">Monthly Income Report PDF</h3>
                  <p className="text-xs text-slate-400">Financial summary statement for teacher accounting.</p>
                </div>
                <button
                  onClick={() => generateReport('income')}
                  className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-purple-600/30 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export PDF</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ReportsPage;
