import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Bell, Plus, Trash2, Send, AlertTriangle } from 'lucide-react';

const NoticeManagement = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    targetGrade: 'all',
    priority: 'normal'
  });

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await API.get('/notices');
      if (res.data.success) setNotices(res.data.notices);
    } catch (err) {
      toast.error('Failed to fetch notices');
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setFormData({
      title: '',
      content: '',
      targetGrade: 'all',
      priority: 'normal'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const res = await API.post('/notices', formData);
      if (res.data.success) {
        toast.success('Notice broadcasted to students!');
        setIsModalOpen(false);
        fetchNotices();
      }
    } catch (err) {
      toast.error('Failed to post notice');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      const res = await API.delete(`/notices/${deleteId}`);
      if (res.data.success) {
        toast.success('Notice deleted');
        setDeleteId(null);
        fetchNotices();
      }
    } catch (err) {
      toast.error('Delete failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Announcements & Broadcast Notices" />

        <main className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Notice Board</h2>
              <p className="text-xs text-slate-400">Broadcast important updates, extra class schedules & exam alerts to students</p>
            </div>
            <button
              onClick={openModal}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2 text-xs transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Notice</span>
            </button>
          </div>

          {/* List */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {notices.map((n) => (
                <div key={n._id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={n.priority}>{n.priority.toUpperCase()}</Badge>
                        <Badge variant="default">
                          Target: {n.targetGrade === 'all' ? 'All Grades' : `Grade ${n.targetGrade.replace('grade', '')}`}
                        </Badge>
                      </div>
                      <button
                        onClick={() => setDeleteId(n._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-white mb-2">{n.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{n.content}</p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                    <span>Posted by: {n.postedBy}</span>
                    <span>{new Date(n.createdAt).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Broadcast Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Broadcast Announcement Notice"
          >
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Notice Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Special Revision Class Schedule"
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Target Grade *</label>
                  <select
                    value={formData.targetGrade}
                    onChange={(e) => setFormData({ ...formData, targetGrade: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="all">All Grades (Grade 9, 10, 11)</option>
                    <option value="grade9">Grade 9 Only</option>
                    <option value="grade10">Grade 10 Only</option>
                    <option value="grade11">Grade 11 Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Priority Level *</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="normal">Normal Broadcast</option>
                    <option value="important">Important Alert</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Notice Description / Content *</label>
                <textarea
                  rows="4"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Type the message to broadcast..."
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                ></textarea>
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
                  {actionLoading ? 'Broadcasting...' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </Modal>

          <ConfirmModal
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleDelete}
            title="Delete Notice"
            message="Are you sure you want to remove this announcement?"
            loading={actionLoading}
          />
        </main>
      </div>
    </div>
  );
};

export default NoticeManagement;
