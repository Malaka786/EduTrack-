import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { GraduationCap, Plus, Save, Award, Calendar, BarChart2 } from 'lucide-react';

const ExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gradeFilter, setGradeFilter] = useState('');

  // Selected Exam Marks Matrix Mode
  const [activeExam, setActiveExam] = useState(null);
  const [examStudents, setExamStudents] = useState([]);
  const [leaderboard, setLeaderboard] = useState(null);
  const [savingMarks, setSavingMarks] = useState(false);

  // Create Exam Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    grade: 10,
    batchId: '',
    examDate: new Date().toISOString().split('T')[0],
    totalMarks: 100,
    passMark: 40
  });

  useEffect(() => {
    fetchBatches();
    fetchExams();
  }, [gradeFilter]);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success) setBatches(res.data.batches);
    } catch (err) {}
  };

  const fetchExams = async () => {
    try {
      const params = {};
      if (gradeFilter) params.grade = gradeFilter;

      const res = await API.get('/exams', { params });
      if (res.data.success) {
        setExams(res.data.exams);
        if (res.data.exams.length > 0 && !activeExam) {
          loadExamMarksMatrix(res.data.exams[0]._id);
        }
      }
    } catch (err) {
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const loadExamMarksMatrix = async (examId) => {
    setLoading(true);
    try {
      const res = await API.get(`/exams/${examId}`);
      if (res.data.success) {
        setActiveExam(res.data.exam);
        setExamStudents(res.data.students);
        setLeaderboard(res.data.leaderboard);
      }
    } catch (err) {
      toast.error('Failed to load exam student matrix');
    } finally {
      setLoading(false);
    }
  };

  const handleMarksChange = (studentId, val) => {
    setExamStudents(prev => prev.map(s => s.studentId === studentId ? { ...s, marksObtained: val } : s));
  };

  const handleSaveMarks = async () => {
    if (!activeExam) return;
    setSavingMarks(true);
    try {
      const payload = examStudents.map(s => ({
        studentId: s.studentId,
        marksObtained: s.marksObtained,
        remarks: s.remarks
      }));

      const res = await API.post(`/exams/${activeExam._id}/marks`, { results: payload });
      if (res.data.success) {
        toast.success('Marks saved & Leaderboard recalculated!');
        setLeaderboard(res.data.leaderboard);
        loadExamMarksMatrix(activeExam._id);
      }
    } catch (err) {
      toast.error('Failed to save exam marks');
    } finally {
      setSavingMarks(false);
    }
  };

  const openCreateModal = () => {
    setFormData({
      title: '',
      grade: 10,
      batchId: batches[0] ? batches[0]._id : '',
      examDate: new Date().toISOString().split('T')[0],
      totalMarks: 100,
      passMark: 40
    });
    setIsModalOpen(true);
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const res = await API.post('/exams', formData);
      if (res.data.success) {
        toast.success('Exam created successfully');
        setIsModalOpen(false);
        fetchExams();
      }
    } catch (err) {
      toast.error('Failed to create exam');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Exam Module & Marks Entry" />

        <main className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Exams & Automated Leaderboards</h2>
              <p className="text-xs text-slate-400">Schedule tests, record marks, and compute top 5 rankings</p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2 text-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Exam</span>
            </button>
          </div>

          {/* Exam Selector Strip */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {exams.map((ex) => (
              <button
                key={ex._id}
                onClick={() => loadExamMarksMatrix(ex._id)}
                className={`p-3.5 rounded-2xl border text-left min-w-[200px] transition-all flex-shrink-0 ${
                  activeExam?._id === ex._id
                    ? 'bg-brand-600/10 border-brand-500 text-white shadow-lg shadow-brand-500/10'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Badge variant={`grade${ex.grade}`}>Grade {ex.grade}</Badge>
                <h4 className="text-sm font-bold text-white mt-2 truncate">{ex.title}</h4>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(ex.examDate).toLocaleDateString('en-GB')}
                </p>
              </button>
            ))}
          </div>

          {/* Leaderboard Summary Cards */}
          {leaderboard && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="glass-card rounded-2xl p-4 border border-slate-800 text-center">
                <p className="text-xs font-semibold text-slate-400">Class Highest</p>
                <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">{leaderboard.highest}</h4>
              </div>
              <div className="glass-card rounded-2xl p-4 border border-slate-800 text-center">
                <p className="text-xs font-semibold text-slate-400">Class Average</p>
                <h4 className="text-2xl font-extrabold text-brand-400 mt-1">{leaderboard.average}</h4>
              </div>
              <div className="glass-card rounded-2xl p-4 border border-slate-800 text-center">
                <p className="text-xs font-semibold text-slate-400">Pass Percentage</p>
                <h4 className="text-2xl font-extrabold text-indigo-400 mt-1">{leaderboard.passPercentage}%</h4>
              </div>
              <div className="glass-card rounded-2xl p-4 border border-slate-800 text-center">
                <p className="text-xs font-semibold text-slate-400">Students Scored</p>
                <h4 className="text-2xl font-extrabold text-amber-400 mt-1">{leaderboard.totalStudents}</h4>
              </div>
            </div>
          )}

          {/* Active Exam Marks Entry Matrix */}
          {activeExam && (
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Marks Entry: {activeExam.title}</h3>
                  <p className="text-xs text-slate-400">
                    Total Marks: {activeExam.totalMarks} | Pass Mark: {activeExam.passMark}
                  </p>
                </div>
                <button
                  onClick={handleSaveMarks}
                  disabled={savingMarks}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingMarks ? 'Updating Ranks...' : 'Save Marks & Calculate Ranks'}</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                      <th className="p-3">Rank</th>
                      <th className="p-3">Student ID</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Marks Obtained</th>
                      <th className="p-3">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {examStudents.map((st) => (
                      <tr key={st.studentId} className="hover:bg-slate-900/40">
                        <td className="p-3 font-bold text-emerald-400">
                          {st.rank ? `#${st.rank}` : '-'}
                        </td>
                        <td className="p-3 font-mono font-semibold text-brand-400">{st.customId}</td>
                        <td className="p-3 font-semibold text-white">{st.fullName}</td>
                        <td className="p-3">
                          <input
                            type="number"
                            min="0"
                            max={activeExam.totalMarks}
                            value={st.marksObtained}
                            onChange={(e) => handleMarksChange(st.studentId, e.target.value)}
                            placeholder="0"
                            className="w-24 p-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                          />
                        </td>
                        <td className="p-3 font-bold text-amber-400">{st.gradeLetter}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Create Exam Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Create New Exam"
          >
            <form onSubmit={handleCreateExam} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Exam Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Grade 10 Geometry Evaluation Test"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Grade Level *</label>
                  <select
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value={9}>Grade 9</option>
                    <option value={10}>Grade 10</option>
                    <option value={11}>Grade 11</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch *</label>
                  <select
                    required
                    value={formData.batchId}
                    onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Exam Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.examDate}
                    onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Total Marks</label>
                  <input
                    type="number"
                    value={formData.totalMarks}
                    onChange={(e) => setFormData({ ...formData, totalMarks: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Pass Mark</label>
                  <input
                    type="number"
                    value={formData.passMark}
                    onChange={(e) => setFormData({ ...formData, passMark: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30"
                >
                  {actionLoading ? 'Creating...' : 'Create Exam'}
                </button>
              </div>
            </form>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default ExamManagement;
