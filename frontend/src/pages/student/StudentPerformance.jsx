import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { TrendingUp, Award, Target, CheckCircle2 } from 'lucide-react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const StudentPerformance = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPerformanceData();
  }, []);

  const fetchPerformanceData = async () => {
    try {
      const res = await API.get('/exams/student/me');
      if (res.data.success) {
        setResults(res.data.results);
      }
    } catch (err) {
      console.error('Failed to load performance analytics', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="Performance Analytics" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  const chartData = {
    labels: results.map((r) => r.exam?.title || 'Test') || [],
    datasets: [
      {
        label: 'Marks Obtained (%)',
        data: results.map((r) => r.marksObtained) || [],
        borderColor: '#026fc7',
        backgroundColor: 'rgba(2, 111, 199, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const avgMarks = results.length > 0
    ? Math.round(results.reduce((acc, r) => acc + r.marksObtained, 0) / results.length)
    : 0;

  const downloadProgressReport = async () => {
    try {
      const res = await API.get('/students/me/dashboard');
      if (res.data.success && res.data.student?._id) {
        const token = localStorage.getItem('edutrack_token');
        window.open(`${API.defaults.baseURL}/reports/student/${res.data.student._id}?token=${token}`, '_blank');
      }
    } catch (err) {}
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Performance Analytics" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Academic Progress & Score Trends</h2>
              <p className="text-xs text-slate-400">Track score trajectories and improvement across O/L monthly evaluations</p>
            </div>
            <button
              onClick={downloadProgressReport}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-brand-600/20 transition-all"
            >
              <span>Download Progress Report (PDF)</span>
            </button>
          </div>

          {/* Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card rounded-2xl p-5 border border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase">Average Exam Score</p>
              <h3 className="text-2xl font-bold text-brand-400 mt-1">{avgMarks}%</h3>
              <p className="text-xs text-slate-500 mt-1">Across all evaluated papers</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase">Evaluations Completed</p>
              <h3 className="text-2xl font-bold text-emerald-400 mt-1">{results.length}</h3>
              <p className="text-xs text-slate-500 mt-1">Tests scored</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase">Target Readiness</p>
              <h3 className="text-2xl font-bold text-amber-400 mt-1">O/L Ready</h3>
              <p className="text-xs text-slate-500 mt-1">On track for distinction</p>
            </div>
          </div>

          {/* Chart */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Score Progress Line Chart</h3>
                <p className="text-xs text-slate-400">Evaluation history graph</p>
              </div>
              <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="h-72">
              <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentPerformance;
