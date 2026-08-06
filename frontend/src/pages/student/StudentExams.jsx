import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Award, Trophy, Star, ChevronRight } from 'lucide-react';

const StudentExams = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExamsAndLeaderboards();
  }, []);

  const fetchExamsAndLeaderboards = async () => {
    try {
      const res = await API.get('/exams/student/me');
      if (res.data.success) {
        setData(res.data.results);
      }
    } catch (err) {
      toast.error('Failed to load exam results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="My Exams & Leaderboard" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="My Exams & Leaderboards" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Exam Marks & Leaderboard Standings</h2>
              <p className="text-xs text-slate-400">Review test scores, grade letters, and automated rank positions</p>
            </div>
          </div>

          <div className="space-y-6">
            {data.length > 0 ? (
              data.map((item) => (
                <div key={item._id} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
                  {/* Exam Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-white">{item.exam?.title}</h3>
                        <Badge variant={`grade${item.exam?.grade}`}>Grade {item.exam?.grade}</Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Exam Date: {item.exam?.examDate ? new Date(item.exam.examDate).toLocaleDateString('en-GB') : '-'}
                      </p>
                    </div>

                    {/* Student Result Card Pill */}
                    <div className="flex items-center gap-6 bg-slate-900/80 px-4 py-2.5 rounded-xl border border-slate-800">
                      <div>
                        <p className="text-xs text-slate-400">Your Score</p>
                        <p className="text-lg font-bold text-brand-400">{item.marksObtained} / {item.exam?.totalMarks || 100}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Grade Letter</p>
                        <p className="text-lg font-bold text-amber-400">{item.gradeLetter}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Your Rank</p>
                        <p className="text-lg font-extrabold text-emerald-400">{item.rank ? `#${item.rank}` : '-'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Top 5 Leaderboard Standings */}
                  {item.leaderboard?.top5 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <span>Class Top 5 Leaderboard</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        {item.leaderboard.top5.map((top, idx) => (
                          <div
                            key={top.studentId}
                            className={`p-3 rounded-xl border text-center transition-all ${
                              top.studentId === item.student
                                ? 'bg-brand-600/20 border-brand-500 text-white shadow-lg shadow-brand-500/20'
                                : 'bg-slate-900 border-slate-800 text-slate-300'
                            }`}
                          >
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mb-1 ${
                              idx === 0 ? 'bg-amber-500 text-slate-950' : (idx === 1 ? 'bg-slate-300 text-slate-950' : 'bg-amber-700 text-white')
                            }`}>
                              #{idx + 1}
                            </span>
                            <p className="text-xs font-bold truncate mt-1">{top.fullName}</p>
                            <p className="text-xs font-mono text-emerald-400 font-semibold mt-0.5">{top.marks} Marks</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center text-slate-500 text-xs">
                No exam results published for your batch yet.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentExams;
