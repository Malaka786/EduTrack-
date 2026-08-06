import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { Award, CheckCircle, XCircle, Clock, Target, TrendingUp, ArrowLeft, BookOpen } from 'lucide-react';

const QuizResult = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [attemptId]);

  const fetchResult = async () => {
    try {
      const res = await API.get(`/quizzes/student/result/${attemptId}`);
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      toast.error('Failed to load quiz result analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar title="Quiz Performance Analysis" />
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  const { attempt, analysis } = data || {};
  const quiz = attempt?.quiz;

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Quiz Evaluation & Result Analysis" />

        <main className="p-8 space-y-6 max-w-5xl mx-auto">
          {/* Top Bar Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/student/quizzes')}
              className="px-4 py-2 bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white rounded-xl text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Quizzes</span>
            </button>
          </div>

          {/* Banner Card */}
          <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="px-3 py-1 bg-brand-500/10 text-brand-400 font-semibold text-xs rounded-full border border-brand-500/20">
                Evaluation Completed
              </span>
              <h2 className="text-2xl font-extrabold text-white">{quiz?.title}</h2>
              <p className="text-xs text-slate-400">Batch: {attempt?.batch?.name || 'All'} | Submitted on {new Date(attempt?.submittedAt).toLocaleDateString('en-GB')}</p>
            </div>

            <div className="flex items-center gap-6 bg-slate-950/80 p-5 rounded-2xl border border-slate-800 text-center">
              <div>
                <p className="text-3xl font-extrabold text-emerald-400">{analysis?.score} / {analysis?.totalMarks}</p>
                <p className="text-xs text-slate-400 mt-1">Final Score</p>
              </div>
              <div className="h-10 w-px bg-slate-800" />
              <div>
                <p className="text-3xl font-extrabold text-brand-400">#{analysis?.rank}</p>
                <p className="text-xs text-slate-400 mt-1">Class Standing</p>
              </div>
            </div>
          </div>

          {/* Quiz Result Analysis Grid (8 Metrics) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Class Rank</p>
              <h4 className="text-xl font-extrabold text-brand-400 mt-1">#{analysis?.rank}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Overall Rank</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Accuracy Rate</p>
              <h4 className="text-xl font-extrabold text-emerald-400 mt-1">{analysis?.accuracy}%</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Precision %</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Highest Score</p>
              <h4 className="text-xl font-extrabold text-purple-400 mt-1">{analysis?.highestScore}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Batch Top Score</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Class Average</p>
              <h4 className="text-xl font-extrabold text-amber-400 mt-1">{analysis?.classAverage}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Mean Score</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Correct Answers</p>
              <h4 className="text-xl font-extrabold text-emerald-400 mt-1">{analysis?.correctCount}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Questions Correct</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Wrong Answers</p>
              <h4 className="text-xl font-extrabold text-rose-400 mt-1">{analysis?.wrongCount}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Questions Missed</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Time Taken</p>
              <h4 className="text-xl font-extrabold text-slate-200 mt-1">
                {Math.floor((analysis?.timeTakenSeconds || 0) / 60)}m {(analysis?.timeTakenSeconds || 0) % 60}s
              </h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Duration Spent</p>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Total Marks</p>
              <h4 className="text-xl font-extrabold text-indigo-400 mt-1">{analysis?.totalMarks}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Paper Max Marks</p>
            </div>
          </div>

          {/* Answer Review Section */}
          {analysis?.enableAnswerReview ? (
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Answer Review & Solution Guide</h3>
                  <p className="text-xs text-slate-400">Review selected choices alongside correct options and teacher explanations</p>
                </div>
              </div>

              <div className="space-y-6">
                {quiz?.questions?.map((q, idx) => {
                  const userAns = attempt?.answers?.find(a => Number(a.questionIndex) === idx);
                  const selectedOpt = userAns ? userAns.selectedOptionIndex : null;
                  const isCorrect = selectedOpt === q.correctOptionIndex;

                  return (
                    <div key={idx} className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-brand-400">Question {idx + 1}</span>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                          isCorrect ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {isCorrect ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{isCorrect ? 'Correct (+1)' : 'Incorrect (0)'}</span>
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold text-white">{q.questionText}</h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        {q.options.map((opt, optIdx) => {
                          const isUserChoice = selectedOpt === optIdx;
                          const isRightChoice = q.correctOptionIndex === optIdx;

                          let style = 'bg-slate-950 border-slate-800 text-slate-400';
                          if (isRightChoice) style = 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold';
                          else if (isUserChoice && !isRightChoice) style = 'bg-rose-500/10 border-rose-500/40 text-rose-300 font-bold';

                          return (
                            <div key={optIdx} className={`p-3 rounded-xl border flex items-center gap-3 ${style}`}>
                              <span className="font-mono font-bold text-xs">{String.fromCharCode(65 + optIdx)}.</span>
                              <span>{opt}</span>
                              {isRightChoice && <span className="ml-auto text-[10px] text-emerald-400 font-bold">✓ Correct</span>}
                              {isUserChoice && !isRightChoice && <span className="ml-auto text-[10px] text-rose-400 font-bold">✗ Your Choice</span>}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <p className="text-xs text-slate-300 italic bg-slate-950 p-3 rounded-xl border border-slate-800">
                          💡 <strong>Explanation:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-8 text-center text-slate-500 text-xs">
              Answer Review has been disabled for this quiz by the Admin.
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default QuizResult;
