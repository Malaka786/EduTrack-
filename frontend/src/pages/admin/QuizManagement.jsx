import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  HelpCircle,
  Plus,
  Trash2,
  Edit,
  Globe,
  Clock,
  Award,
  Download,
  Users,
  Shuffle,
  Eye,
  CheckCircle,
  XCircle
} from 'lucide-react';

const QuizManagement = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [batches, setBatches] = useState([]);
  const [questionBank, setQuestionBank] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');

  // Modals
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isBankImportModalOpen, setIsBankImportModalOpen] = useState(false);
  const [isAttemptsModalOpen, setIsAttemptsModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);

  const [attemptsList, setAttemptsList] = useState([]);
  const [currentQuizForAttempts, setCurrentQuizForAttempts] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    grade: '11',
    batchId: '',
    category: 'Model Papers',
    timerMinutes: 15,
    totalMarks: 10,
    randomizeQuestions: true,
    enableAnswerReview: true,
    questions: []
  });

  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [selectedGrade, selectedBatch]);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success) setBatches(res.data.batches);
    } catch (err) {}
  };

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const res = await API.get('/quizzes', {
        params: {
          grade: selectedGrade || undefined,
          batchId: selectedBatch || undefined
        }
      });
      if (res.data.success) {
        setQuizzes(res.data.quizzes);
      }
    } catch (err) {
      toast.error('Failed to load quiz list');
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestionBank = async (grade) => {
    try {
      const res = await API.get(`/quizzes/question-bank?grade=${grade}`);
      if (res.data.success) {
        setQuestionBank(res.data.questions);
      }
    } catch (err) {}
  };

  const openCreateQuizModal = () => {
    setEditingQuiz(null);
    const defaultBatch = batches[0] ? batches[0]._id : '';
    setQuizForm({
      title: '',
      description: '',
      grade: '11',
      batchId: defaultBatch,
      category: 'Model Papers',
      timerMinutes: 15,
      totalMarks: 5,
      randomizeQuestions: true,
      enableAnswerReview: true,
      questions: []
    });
    fetchQuestionBank('11');
    setIsQuizModalOpen(true);
  };

  const openEditQuizModal = (quiz) => {
    setEditingQuiz(quiz);
    setQuizForm({
      title: quiz.title,
      description: quiz.description || '',
      grade: String(quiz.grade),
      batchId: quiz.batch ? quiz.batch._id : '',
      category: quiz.category || 'General',
      timerMinutes: quiz.timerMinutes,
      totalMarks: quiz.totalMarks,
      randomizeQuestions: quiz.randomizeQuestions,
      enableAnswerReview: quiz.enableAnswerReview,
      questions: quiz.questions || []
    });
    fetchQuestionBank(String(quiz.grade));
    setIsQuizModalOpen(true);
  };

  const handleGradeChangeInForm = (newGrade) => {
    setQuizForm({ ...quizForm, grade: newGrade });
    fetchQuestionBank(newGrade);
  };

  const addEmptyQuestionToQuiz = () => {
    setQuizForm({
      ...quizForm,
      questions: [
        ...quizForm.questions,
        {
          questionText: '',
          options: ['', '', '', ''],
          correctOptionIndex: 0,
          marks: 1,
          explanation: ''
        }
      ]
    });
  };

  const importFromQuestionBank = (bankQuestion) => {
    setQuizForm({
      ...quizForm,
      questions: [
        ...quizForm.questions,
        {
          questionText: bankQuestion.questionText,
          options: bankQuestion.options,
          correctOptionIndex: bankQuestion.correctOptionIndex,
          marks: 1,
          explanation: bankQuestion.explanation || ''
        }
      ]
    });
    toast.success('Question imported into quiz!');
  };

  const removeQuestionFromQuiz = (idx) => {
    const updated = quizForm.questions.filter((_, i) => i !== idx);
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (quizForm.questions.length === 0) {
      return toast.error('Please add at least 1 question to the quiz');
    }
    setActionLoading(true);

    try {
      if (editingQuiz) {
        const res = await API.put(`/quizzes/${editingQuiz._id}`, quizForm);
        if (res.data.success) {
          toast.success('Quiz updated successfully');
          setIsQuizModalOpen(false);
          fetchQuizzes();
        }
      } else {
        const res = await API.post('/quizzes', quizForm);
        if (res.data.success) {
          toast.success('Quiz created successfully');
          setIsQuizModalOpen(false);
          fetchQuizzes();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save quiz');
    } finally {
      setActionLoading(false);
    }
  };

  const togglePublishStatus = async (quizId) => {
    try {
      const res = await API.patch(`/quizzes/${quizId}/publish`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchQuizzes();
      }
    } catch (err) {
      toast.error('Failed to change publish status');
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz and all its student attempts?')) return;
    try {
      const res = await API.delete(`/quizzes/${quizId}`);
      if (res.data.success) {
        toast.success('Quiz deleted');
        fetchQuizzes();
      }
    } catch (err) {
      toast.error('Failed to delete quiz');
    }
  };

  const openAttemptsModal = async (quiz) => {
    setCurrentQuizForAttempts(quiz);
    try {
      const res = await API.get(`/quizzes/admin/attempts?quizId=${quiz._id}`);
      if (res.data.success) {
        setAttemptsList(res.data.attempts);
        setIsAttemptsModalOpen(true);
      }
    } catch (err) {
      toast.error('Failed to load student attempts');
    }
  };

  const exportQuizResults = (quizId) => {
    const token = localStorage.getItem('edutrack_token');
    window.open(`${API.defaults.baseURL}/quizzes/admin/export/${quizId}?token=${token}`, '_blank');
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Quiz & Examination Management" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Quiz Studio & Automated Evaluations</h2>
              <p className="text-xs text-slate-400">Create timed online MCQs, randomize questions, and view student attempt analytics</p>
            </div>
            <button
              onClick={openCreateQuizModal}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Quiz</span>
            </button>
          </div>

          {/* Filters */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
              >
                <option value="">All Grades</option>
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
              </select>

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

            <span className="text-xs text-brand-400 font-semibold">{quizzes.length} Quizzes Found</span>
          </div>

          {/* Quizzes Table */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                      <th className="p-4">Quiz Title</th>
                      <th className="p-4">Grade & Batch</th>
                      <th className="p-4">Timer & Marks</th>
                      <th className="p-4">Questions</th>
                      <th className="p-4">Settings</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {quizzes.length > 0 ? (
                      quizzes.map((q) => (
                        <tr key={q._id} className="hover:bg-slate-900/50">
                          <td className="p-4 font-bold text-white">
                            <span className="block">{q.title}</span>
                            <span className="text-[11px] text-slate-400 font-normal">{q.category}</span>
                          </td>
                          <td className="p-4">
                            <Badge variant={`grade${q.grade}`}>Grade {q.grade}</Badge>
                            <span className="block text-[11px] text-slate-400 mt-1">{q.batch ? q.batch.name : 'All'}</span>
                          </td>
                          <td className="p-4 text-slate-300">
                            <span className="flex items-center gap-1">⏱ {q.timerMinutes} Mins</span>
                            <span className="block text-emerald-400 font-bold">Marks: {q.totalMarks}</span>
                          </td>
                          <td className="p-4 font-semibold text-brand-400">{q.questions?.length || 0} Questions</td>
                          <td className="p-4 space-y-1 text-[10px]">
                            <span className={`block px-2 py-0.5 rounded ${q.randomizeQuestions ? 'bg-indigo-500/10 text-indigo-300' : 'bg-slate-800 text-slate-400'}`}>
                              🔀 Randomize: {q.randomizeQuestions ? 'YES' : 'NO'}
                            </span>
                            <span className={`block px-2 py-0.5 rounded ${q.enableAnswerReview ? 'bg-emerald-500/10 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                              👁 Review: {q.enableAnswerReview ? 'ENABLED' : 'DISABLED'}
                            </span>
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => togglePublishStatus(q._id)}
                              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                                q.status === 'published'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-rose-500/10 hover:text-rose-400'
                                  : 'bg-slate-800 text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-400'
                              }`}
                              title="Click to Publish / Unpublish"
                            >
                              {q.status === 'published' ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openAttemptsModal(q)}
                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-brand-400 hover:text-white"
                                title="View Student Scores & Attempts"
                              >
                                <Users className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => openEditQuizModal(q)}
                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                                title="Edit Quiz"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteQuiz(q._id)}
                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-rose-400 hover:text-rose-300"
                                title="Delete Quiz"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="p-8 text-center text-slate-500">No quizzes created yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Create / Edit Quiz Modal */}
          <Modal
            isOpen={isQuizModalOpen}
            onClose={() => setIsQuizModalOpen(false)}
            title={editingQuiz ? 'Edit Quiz Settings & Questions' : 'Create New Online Quiz'}
          >
            <form onSubmit={handleSaveQuiz} className="space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-2">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Quiz Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grade 11 Quadratic Equations & Graphs Paper"
                  value={quizForm.title}
                  onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Grade Level *</label>
                  <select
                    value={quizForm.grade}
                    onChange={(e) => handleGradeChangeInForm(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="9">Grade 9</option>
                    <option value="10">Grade 10</option>
                    <option value="11">Grade 11</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Assign to Batch *</label>
                  <select
                    required
                    value={quizForm.batchId}
                    onChange={(e) => setQuizForm({ ...quizForm, batchId: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Timer (Minutes) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quizForm.timerMinutes}
                    onChange={(e) => setQuizForm({ ...quizForm, timerMinutes: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Total Marks *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quizForm.totalMarks}
                    onChange={(e) => setQuizForm({ ...quizForm, totalMarks: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-4 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quizForm.randomizeQuestions}
                    onChange={(e) => setQuizForm({ ...quizForm, randomizeQuestions: e.target.checked })}
                    className="w-4 h-4 text-brand-600 rounded"
                  />
                  <span className="text-slate-300 font-semibold">Randomize Questions</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quizForm.enableAnswerReview}
                    onChange={(e) => setQuizForm({ ...quizForm, enableAnswerReview: e.target.checked })}
                    className="w-4 h-4 text-brand-600 rounded"
                  />
                  <span className="text-slate-300 font-semibold">Enable Answer Review</span>
                </label>
              </div>

              {/* Question Bank Import Section */}
              <div className="border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-white">Quiz Questions ({quizForm.questions.length})</h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsBankImportModalOpen(true)}
                      className="px-3 py-1.5 bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30 font-semibold rounded-lg text-xs"
                    >
                      + Import from Question Bank ({questionBank.length})
                    </button>
                    <button
                      type="button"
                      onClick={addEmptyQuestionToQuiz}
                      className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-lg text-xs"
                    >
                      + Add Question
                    </button>
                  </div>
                </div>

                {/* Question List */}
                <div className="space-y-4">
                  {quizForm.questions.map((q, qIdx) => (
                    <div key={qIdx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-brand-400">Question {qIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeQuestionFromQuiz(qIdx)}
                          className="text-rose-400 hover:text-rose-300"
                        >
                          Remove
                        </button>
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Enter Question Text"
                        value={q.questionText}
                        onChange={(e) => {
                          const updated = [...quizForm.questions];
                          updated[qIdx].questionText = e.target.value;
                          setQuizForm({ ...quizForm, questions: updated });
                        }}
                        className="w-full p-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct_${qIdx}`}
                              checked={q.correctOptionIndex === optIdx}
                              onChange={() => {
                                const updated = [...quizForm.questions];
                                updated[qIdx].correctOptionIndex = optIdx;
                                setQuizForm({ ...quizForm, questions: updated });
                              }}
                            />
                            <input
                              type="text"
                              required
                              placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                              value={q.options[optIdx] || ''}
                              onChange={(e) => {
                                const updated = [...quizForm.questions];
                                const opts = [...(updated[qIdx].options || [])];
                                opts[optIdx] = e.target.value;
                                updated[qIdx].options = opts;
                                setQuizForm({ ...quizForm, questions: updated });
                              }}
                              className="w-full p-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsQuizModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl"
                >
                  {editingQuiz ? 'Save Quiz Changes' : 'Create Quiz'}
                </button>
              </div>
            </form>
          </Modal>

          {/* Import Question Bank Modal */}
          <Modal
            isOpen={isBankImportModalOpen}
            onClose={() => setIsBankImportModalOpen(false)}
            title={`Import Questions from Question Bank (Grade ${quizForm.grade})`}
          >
            <div className="space-y-3 text-xs max-h-[60vh] overflow-y-auto">
              {questionBank.length > 0 ? (
                questionBank.map((bq) => (
                  <div key={bq._id} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-brand-400">{bq.category}</span>
                      <p className="text-white font-semibold mt-0.5">{bq.questionText}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => importFromQuestionBank(bq)}
                      className="px-3 py-1.5 bg-brand-600 text-white rounded-lg font-semibold hover:bg-brand-500"
                    >
                      Import
                    </button>
                  </div>
                ))
              ) : (
                <p className="p-6 text-center text-slate-500">No questions available in Question Bank for Grade {quizForm.grade}. Add items in Question Bank page.</p>
              )}
            </div>
          </Modal>

          {/* View Student Attempts Modal */}
          <Modal
            isOpen={isAttemptsModalOpen}
            onClose={() => setIsAttemptsModalOpen(false)}
            title={`Student Attempts & Scores - ${currentQuizForAttempts?.title || ''}`}
          >
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-slate-400 font-semibold">{attemptsList.length} Student Submissions</span>
                <button
                  onClick={() => exportQuizResults(currentQuizForAttempts._id)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Quiz Results (PDF)</span>
                </button>
              </div>

              <div className="max-h-[50vh] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 font-semibold">
                      <th className="p-3">Rank</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Score</th>
                      <th className="p-3">Accuracy</th>
                      <th className="p-3">Time Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {attemptsList.length > 0 ? (
                      attemptsList.map((a, idx) => (
                        <tr key={a._id}>
                          <td className="p-3 font-bold text-amber-400">#{idx + 1}</td>
                          <td className="p-3 font-semibold text-white">{a.student ? a.student.fullName : 'N/A'}</td>
                          <td className="p-3 font-bold text-emerald-400">{a.score} / {a.totalMarks}</td>
                          <td className="p-3 text-slate-300">{a.accuracy}%</td>
                          <td className="p-3 text-slate-400">{Math.floor(a.timeTakenSeconds / 60)}m {a.timeTakenSeconds % 60}s</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-slate-500">No attempts logged yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default QuizManagement;
