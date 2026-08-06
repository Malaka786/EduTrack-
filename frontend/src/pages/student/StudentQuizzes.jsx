import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HelpCircle, Clock, Award, Play, History, CheckCircle, ChevronRight, FileText } from 'lucide-react';

const StudentQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuizForInstructions, setSelectedQuizForInstructions] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await API.get('/quizzes/student/available');
      if (res.data.success) {
        setQuizzes(res.data.quizzes);
      }
    } catch (err) {
      toast.error('Failed to load available quizzes');
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quizId) => {
    setSelectedQuizForInstructions(null);
    navigate(`/student/quiz/${quizId}`);
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Online Quiz Evaluation Center" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Batch Online Quizzes</h2>
              <p className="text-xs text-slate-400">Attempt timed practice tests and review instant academic result analytics</p>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizzes.length > 0 ? (
                quizzes.map((q) => (
                  <div key={q._id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-brand-500/40 transition-all">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20 uppercase">
                          {q.batchName}
                        </span>
                        {q.bestScore !== null && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                            <Award className="w-3 h-3" /> Best: {q.bestScore} / {q.totalMarks}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-white leading-snug">{q.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{q.description || 'No special description provided.'}</p>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-purple-400" />
                          <span>{q.timerMinutes} Mins</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-brand-400" />
                          <span>{q.questionCount} Questions</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 mt-4 border-t border-slate-800 flex items-center gap-2">
                      <button
                        onClick={() => setSelectedQuizForInstructions(q)}
                        className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-brand-600/30 transition-all"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Quiz</span>
                      </button>

                      {q.lastAttemptId && (
                        <button
                          onClick={() => navigate(`/student/quiz-result/${q.lastAttemptId}`)}
                          className="px-3 py-2.5 bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white rounded-xl text-xs flex items-center gap-1"
                          title="View Result Analytics"
                        >
                          <History className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 glass-card rounded-2xl p-12 text-center text-slate-500 text-xs">
                  No published quizzes available for your batch at this moment.
                </div>
              )}
            </div>
          )}

          {/* Instructions Modal */}
          <Modal
            isOpen={!!selectedQuizForInstructions}
            onClose={() => setSelectedQuizForInstructions(null)}
            title="Quiz Instructions & Rules"
          >
            {selectedQuizForInstructions && (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="text-sm font-bold text-white">{selectedQuizForInstructions.title}</h4>
                  <p className="text-slate-400">{selectedQuizForInstructions.description}</p>
                </div>

                <div className="space-y-2 text-slate-300">
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Total Questions: <strong>{selectedQuizForInstructions.questionCount}</strong></span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Time Allowed: <strong>{selectedQuizForInstructions.timerMinutes} Minutes</strong></span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Total Marks: <strong>{selectedQuizForInstructions.totalMarks} Marks</strong></span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-amber-400" />
                    <span><strong>Auto Submit:</strong> The quiz will automatically submit when the timer expires.</span>
                  </p>
                </div>

                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                  <button
                    onClick={() => setSelectedQuizForInstructions(null)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => startQuiz(selectedQuizForInstructions._id)}
                    className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl flex items-center gap-2"
                  >
                    <span>I Agree & Begin Quiz</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default StudentQuizzes;
