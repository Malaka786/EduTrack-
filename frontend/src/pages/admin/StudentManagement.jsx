import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Search, Plus, Eye, Edit2, Trash2, UserPlus, Filter } from 'lucide-react';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    studentId: '',
    fullName: '',
    email: '',
    password: '',
    grade: 10,
    batchId: '',
    gender: 'Male',
    phone: '',
    parentName: '',
    parentPhone: '',
    address: '',
    teacherNotes: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchBatches();
    fetchStudents();
  }, [search, gradeFilter, batchFilter, statusFilter]);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success) {
        setBatches(res.data.batches);
      }
    } catch (err) {
      console.error('Failed to fetch batches', err);
    }
  };

  const fetchStudents = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (gradeFilter) params.grade = gradeFilter;
      if (batchFilter) params.batch = batchFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await API.get('/students', { params });
      if (res.data.success) {
        setStudents(res.data.students);
      }
    } catch (err) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData({
      studentId: `STU${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: '',
      email: '',
      password: 'student123',
      grade: 10,
      batchId: batches.length > 0 ? batches[0]._id : '',
      gender: 'Male',
      phone: '',
      parentName: '',
      parentPhone: '',
      address: '',
      teacherNotes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (st) => {
    setEditingStudent(st);
    setFormData({
      studentId: st.studentId,
      fullName: st.fullName,
      email: st.user?.email || '',
      password: '',
      grade: st.grade,
      batchId: st.batch ? st.batch._id : '',
      gender: st.gender || 'Male',
      phone: st.phone,
      parentName: st.parentName,
      parentPhone: st.parentPhone,
      address: st.address || '',
      status: st.status || 'active',
      teacherNotes: st.teacherNotes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      if (editingStudent) {
        // Update
        const res = await API.put(`/students/${editingStudent._id}`, formData);
        if (res.data.success) {
          toast.success('Student profile updated');
          setIsModalOpen(false);
          fetchStudents();
        }
      } else {
        // Create
        const res = await API.post('/students', formData);
        if (res.data.success) {
          toast.success('Student account created successfully');
          setIsModalOpen(false);
          fetchStudents();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      const res = await API.delete(`/students/${deleteId}`);
      if (res.data.success) {
        toast.success('Student record deleted');
        setDeleteId(null);
        fetchStudents();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Student Management" />

        <main className="p-8 space-y-6">
          {/* Action Header */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">All Enrolled Students</h2>
              <p className="text-xs text-slate-400">Manage student accounts, profiles and batch assignments</p>
            </div>
            <button
              onClick={openAddModal}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-brand-600/30 flex items-center gap-2 text-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create New Student</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, ID, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>

            {/* Grade Filter */}
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Grades</option>
              <option value="9">Grade 9</option>
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
            </select>

            {/* Batch Filter */}
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Batches</option>
              {batches.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Students Table */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                      <th className="p-4">Student ID</th>
                      <th className="p-4">Full Name</th>
                      <th className="p-4">Grade</th>
                      <th className="p-4">Batch</th>
                      <th className="p-4">Parent / Contact</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm">
                    {students.length > 0 ? (
                      students.map((st) => (
                        <tr key={st._id} className="hover:bg-slate-900/40 transition-colors">
                          <td className="p-4 font-mono font-semibold text-brand-400">{st.studentId}</td>
                          <td className="p-4 font-semibold text-white">{st.fullName}</td>
                          <td className="p-4">
                            <Badge variant={`grade${st.grade}`}>Grade {st.grade}</Badge>
                          </td>
                          <td className="p-4 text-slate-300">{st.batch?.name || 'Unassigned'}</td>
                          <td className="p-4">
                            <p className="text-slate-200">{st.parentName}</p>
                            <p className="text-xs text-slate-500">{st.parentPhone}</p>
                          </td>
                          <td className="p-4">
                            <Badge variant={st.status}>{st.status.toUpperCase()}</Badge>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await API.patch(`/students/${st._id}/status`);
                                    if (res.data.success) {
                                      toast.success(res.data.message);
                                      fetchStudents();
                                    }
                                  } catch (err) {
                                    toast.error('Failed to change status');
                                  }
                                }}
                                title={st.status === 'active' ? 'Deactivate Student' : 'Activate Student'}
                                className={`px-2 py-1 text-[10px] font-bold uppercase rounded-lg border transition-colors ${
                                  st.status === 'active'
                                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                                }`}
                              >
                                {st.status === 'active' ? 'Deactivate' : 'Activate'}
                              </button>

                              <button
                                onClick={() => navigate(`/admin/students/${st._id}`)}
                                title="View Profile"
                                className="p-1.5 text-slate-400 hover:text-brand-400 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openEditModal(st)}
                                title="Edit Student"
                                className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteId(st._id)}
                                title="Delete Student"
                                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="p-8 text-center text-slate-500 text-xs">
                          No students matching your search criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Add / Edit Student Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={editingStudent ? 'Edit Student Profile' : 'Add New Student'}
            maxWidth="max-w-2xl"
          >
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Student ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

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
                  <label className="block text-slate-400 font-semibold mb-1">Assign Batch *</label>
                  <select
                    required
                    value={formData.batchId}
                    onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="">Select Batch</option>
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name} (Grade {b.grade})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Student Phone *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Parent Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.parentName}
                    onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Parent Phone *</label>
                  <input
                    type="text"
                    required
                    value={formData.parentPhone}
                    onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                {!editingStudent && (
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Account Password</label>
                    <input
                      type="text"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Default: student123"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Teacher Notes / Feedback</label>
                <textarea
                  rows="2"
                  value={formData.teacherNotes}
                  onChange={(e) => setFormData({ ...formData, teacherNotes: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30"
                >
                  {actionLoading ? 'Saving...' : (editingStudent ? 'Update Student' : 'Create Student')}
                </button>
              </div>
            </form>
          </Modal>

          {/* Confirm Delete Modal */}
          <ConfirmModal
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleDelete}
            title="Delete Student Account"
            message="Are you sure you want to delete this student profile? This will delete all attendance records, fees, and exam results."
            loading={actionLoading}
          />
        </main>
      </div>
    </div>
  );
};

export default StudentManagement;
