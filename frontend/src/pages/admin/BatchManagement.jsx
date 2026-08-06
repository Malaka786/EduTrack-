import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { BookOpen, Plus, Edit2, Trash2, Users, Calendar, DollarSign } from 'lucide-react';

const BatchManagement = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gradeFilter, setGradeFilter] = useState('');
  const [batchSearch, setBatchSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    grade: 10,
    schedule: '',
    monthlyFee: 3000,
    maxStudents: 50,
    status: 'active'
  });

  useEffect(() => {
    fetchBatches();
  }, [gradeFilter]);

  const fetchBatches = async () => {
    try {
      const params = {};
      if (gradeFilter) params.grade = gradeFilter;

      const res = await API.get('/batches', { params });
      if (res.data.success) {
        setBatches(res.data.batches);
      }
    } catch (err) {
      toast.error('Failed to load batches');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingBatch(null);
    setFormData({
      name: '',
      grade: 10,
      schedule: 'Every Saturday 8:00 AM - 10:30 AM',
      monthlyFee: 3000,
      maxStudents: 50,
      status: 'active'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingBatch(b);
    setFormData({
      name: b.name,
      grade: b.grade,
      schedule: b.schedule,
      monthlyFee: b.monthlyFee,
      maxStudents: b.maxStudents,
      status: b.status || 'active'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      if (editingBatch) {
        const res = await API.put(`/batches/${editingBatch._id}`, formData);
        if (res.data.success) {
          toast.success('Batch updated successfully');
          setIsModalOpen(false);
          fetchBatches();
        }
      } else {
        const res = await API.post('/batches', formData);
        if (res.data.success) {
          toast.success('Batch created successfully');
          setIsModalOpen(false);
          fetchBatches();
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
      const res = await API.delete(`/batches/${deleteId}`);
      if (res.data.success) {
        toast.success('Batch deleted');
        setDeleteId(null);
        fetchBatches();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete batch');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Batch Management" />

        <main className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Tuition Grade Batches</h2>
              <p className="text-xs text-slate-400">Configure schedules, fees, and student limits per grade</p>
            </div>
            <button
              onClick={openAddModal}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Batch</span>
            </button>
          </div>

          {/* Filter Bar with Search */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search batch name or schedule..."
                value={batchSearch}
                onChange={(e) => setBatchSearch(e.target.value)}
                className="w-full pl-3 pr-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Filter Grade:</span>
              {['', '9', '10', '11'].map((g) => (
                <button
                  key={g}
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    gradeFilter === g
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {g ? `Grade ${g}` : 'All Grades'}
                </button>
              ))}
            </div>
          </div>

          {/* Batches Grid */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {batches
                .filter(b => !batchSearch || b.name.toLowerCase().includes(batchSearch.toLowerCase()) || b.schedule.toLowerCase().includes(batchSearch.toLowerCase()))
                .map((b) => (
                <div key={b._id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={`grade${b.grade}`}>Grade {b.grade}</Badge>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(b)}
                          className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(b._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">{b.name}</h3>

                    <div className="space-y-2 text-xs text-slate-400 my-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-brand-400" />
                        <span>{b.schedule}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-emerald-400" />
                        <span>Monthly Fee: <strong className="text-white">Rs. {b.monthlyFee.toLocaleString()}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-400" />
                        <span>Enrolled Students: <strong className="text-white">{b.studentCount || 0} / {b.maxStudents}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Capacity Bar */}
                  <div className="pt-4 border-t border-slate-800/80">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Capacity</span>
                      <span className="text-brand-400 font-semibold">
                        {Math.round(((b.studentCount || 0) / b.maxStudents) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.round(((b.studentCount || 0) / b.maxStudents) * 100))}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add/Edit Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={editingBatch ? 'Edit Batch Details' : 'Create New Batch'}
          >
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Grade 10 Mathematics Revision"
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
                  <label className="block text-slate-400 font-semibold mb-1">Monthly Fee (LKR) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.monthlyFee}
                    onChange={(e) => setFormData({ ...formData, monthlyFee: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Weekly Schedule *</label>
                <input
                  type="text"
                  required
                  value={formData.schedule}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  placeholder="e.g. Every Saturday 8:00 AM - 10:30 AM"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Maximum Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={formData.maxStudents}
                  onChange={(e) => setFormData({ ...formData, maxStudents: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                />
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
                  {actionLoading ? 'Saving...' : (editingBatch ? 'Update Batch' : 'Create Batch')}
                </button>
              </div>
            </form>
          </Modal>

          <ConfirmModal
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleDelete}
            title="Delete Batch"
            message="Are you sure you want to delete this batch?"
            loading={actionLoading}
          />
        </main>
      </div>
    </div>
  );
};

export default BatchManagement;
