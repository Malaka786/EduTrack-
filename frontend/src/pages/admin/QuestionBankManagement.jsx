import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HelpCircle, Plus, Trash2, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

const QuestionBankManagement = () => {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedGrade, setSelectedGrade] = useState('11');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [categoryForm, setCategoryForm] = useState({ name: '', grade: '11' });
  const [questionForm, setQuestionForm] = useState({
    grade: '11',
    category: 'Algebra',
    questionText: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correctOptionIndex: 0,
    explanation: ''
  });

  useEffect(() => {
    fetchCategories();
  }, [selectedGrade]);

  useEffect(() => {
    fetchQuestions();
  }, [selectedGrade, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await API.get(`/quizzes/question-bank/categories?grade=${selectedGrade}`);
      if (res.data.success) {
        setCategories(res.data.categories);
        if (res.data.categories.length > 0 && !selectedCategory) {
          setSelectedCategory(res.data.categories[0].name);
        }
      }
    } catch (err) {}
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await API.get('/quizzes/question-bank', {
        params: {
          grade: selectedGrade,
          category: selectedCategory || undefined
        }
      });
      if (res.data.success) {
        setQuestions(res.data.questions);
      }
    } catch (err) {
      toast.error('Failed to load Question Bank items');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await API.post('/quizzes/question-bank/categories', categoryForm);
      if (res.data.success) {
        toast.success('Question Category created');
        setIsCategoryModalOpen(false);
        setCategoryForm({ name: '', grade: selectedGrade });
        fetchCategories();
      }
    } catch (err) {
      toast.error('Failed to create category');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!questionForm.questionText || !questionForm.option1 || !questionForm.option2) {
      return toast.error('Please enter question text and at least 2 options');
    }
    setActionLoading(true);

    const payload = {
      grade: Number(questionForm.grade),
      category: questionForm.category,
      questionText: questionForm.questionText,
      options: [
        questionForm.option1,
        questionForm.option2,
        questionForm.option3,
        questionForm.option4
      ].filter(Boolean),
      correctOptionIndex: Number(questionForm.correctOptionIndex),
      explanation: questionForm.explanation
    };

    try {
      const res = await API.post('/quizzes/question-bank', payload);
      if (res.data.success) {
        toast.success('Question saved to Question Bank');
        setIsAddModalOpen(false);
        setQuestionForm({
          grade: selectedGrade,
          category: selectedCategory || 'Algebra',
          questionText: '',
          option1: '',
          option2: '',
          option3: '',
          option4: '',
          correctOptionIndex: 0,
          explanation: ''
        });
        fetchQuestions();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add question');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this question from Question Bank?')) return;
    try {
      const res = await API.delete(`/quizzes/question-bank/${id}`);
      if (res.data.success) {
        toast.success('Question removed');
        fetchQuestions();
      }
    } catch (err) {
      toast.error('Failed to delete question');
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="O/L Question Bank Repository" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Central Question Bank</h2>
              <p className="text-xs text-slate-400">Store and categorize O/L Mathematics questions to reuse across online quizzes</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="px-4 py-2 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-semibold rounded-xl text-xs flex items-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>Add Category</span>
              </button>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2 text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Question</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Select Grade:</span>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  <option value="9">Grade 9</option>
                  <option value="10">Grade 10</option>
                  <option value="11">Grade 11</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Category:</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <span className="text-xs text-brand-400 font-semibold">{questions.length} Items in Bank</span>
          </div>

          {/* Questions Grid */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {questions.length > 0 ? (
                questions.map((q, idx) => (
                  <div key={q._id} className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-brand-500/10 text-brand-400 font-bold text-xs flex items-center justify-center border border-brand-500/20">
                          Q{idx + 1}
                        </span>
                        <div>
                          <Badge variant={`grade${q.grade}`}>Grade {q.grade}</Badge>
                          <span className="ml-2 text-xs text-slate-400 font-semibold">{q.category}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteQuestion(q._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h4 className="text-sm font-semibold text-white leading-snug">{q.questionText}</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = optIdx === q.correctOptionIndex;
                        return (
                          <div
                            key={optIdx}
                            className={`p-3 rounded-xl border flex items-center gap-3.5 ${
                              isCorrect
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-semibold'
                                : 'bg-slate-900/60 border-slate-800 text-slate-300'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              isCorrect ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <p className="text-xs text-slate-400 italic bg-slate-900/40 p-3 rounded-xl border border-slate-800">
                        💡 <strong>Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="glass-card rounded-2xl p-12 text-center text-slate-500 text-xs">
                  No questions found in Question Bank for the selected filters.
                </div>
              )}
            </div>
          )}

          {/* Add Category Modal */}
          <Modal
            isOpen={isCategoryModalOpen}
            onClose={() => setIsCategoryModalOpen(false)}
            title="Create Question Category"
          >
            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Target Grade *</label>
                <select
                  value={categoryForm.grade}
                  onChange={(e) => setCategoryForm({ ...categoryForm, grade: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                >
                  <option value="9">Grade 9</option>
                  <option value="10">Grade 10</option>
                  <option value="11">Grade 11</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Geometry & Theorems"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl"
                >
                  Create Category
                </button>
              </div>
            </form>
          </Modal>

          {/* Add Question Modal */}
          <Modal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            title="Add Question to Bank"
          >
            <form onSubmit={handleAddQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Grade *</label>
                  <select
                    value={questionForm.grade}
                    onChange={(e) => setQuestionForm({ ...questionForm, grade: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="9">Grade 9</option>
                    <option value="10">Grade 10</option>
                    <option value="11">Grade 11</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.category}
                    onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Question Text *</label>
                <textarea
                  required
                  rows="2"
                  value={questionForm.questionText}
                  onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                  placeholder="e.g. Find the value of x if 2x + 5 = 15"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-slate-400 font-semibold">Options (Select radio for correct option) *</label>
                {[1, 2, 3, 4].map((num, idx) => (
                  <div key={num} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="correctOption"
                      checked={questionForm.correctOptionIndex === idx}
                      onChange={() => setQuestionForm({ ...questionForm, correctOptionIndex: idx })}
                      className="w-4 h-4 text-brand-600 focus:ring-brand-500"
                    />
                    <input
                      type="text"
                      required={idx < 2}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      value={questionForm[`option${num}`]}
                      onChange={(e) => setQuestionForm({ ...questionForm, [`option${num}`]: e.target.value })}
                      className="flex-1 p-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Explanation (Optional)</label>
                <input
                  type="text"
                  value={questionForm.explanation}
                  onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  placeholder="Solution steps or hint for student review"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl"
                >
                  Save Question
                </button>
              </div>
            </form>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default QuestionBankManagement;
