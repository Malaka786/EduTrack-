import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { FileText, UploadCloud, Download, Trash2, Plus, File, BookOpen } from 'lucide-react';

const StudyMaterialsManagement = () => {
  const [materials, setMaterials] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    grade: 10,
    batchId: '',
    category: 'note'
  });
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchBatches();
    fetchMaterials();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success) setBatches(res.data.batches);
    } catch (err) {}
  };

  const fetchMaterials = async () => {
    try {
      const res = await API.get('/materials');
      if (res.data.success) setMaterials(res.data.materials);
    } catch (err) {
      toast.error('Failed to load study materials');
    } finally {
      setLoading(false);
    }
  };

  const openUploadModal = () => {
    setFormData({
      title: '',
      grade: 10,
      batchId: batches[0] ? batches[0]._id : '',
      category: 'note'
    });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a PDF file');
      return;
    }

    setActionLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('grade', formData.grade);
      data.append('batchId', formData.batchId);
      data.append('category', formData.category);
      data.append('file', selectedFile);

      const res = await API.post('/materials', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        toast.success('Study material uploaded');
        setIsModalOpen(false);
        fetchMaterials();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      const res = await API.delete(`/materials/${deleteId}`);
      if (res.data.success) {
        toast.success('Study material deleted');
        setDeleteId(null);
        fetchMaterials();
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
        <Navbar title="Study Materials & Notes Hub" />

        <main className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Digital Learning Repository</h2>
              <p className="text-xs text-slate-400">Upload PDF short notes, model papers, and homework assignments</p>
            </div>
            <button
              onClick={openUploadModal}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 flex items-center gap-2 text-xs transition-all"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload PDF Material</span>
            </button>
          </div>

          {/* List */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {materials.map((m) => (
                <div key={m._id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={`grade${m.grade}`}>Grade {m.grade}</Badge>
                      <button
                        onClick={() => setDeleteId(m._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-start gap-3 my-2">
                      <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white leading-snug">{m.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{m.fileName} ({m.fileSize})</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-brand-400 tracking-wider">
                      {m.category.replace('_', ' ')}
                    </span>

                    <a
                      href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${m.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upload Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Upload Study Material PDF"
          >
            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Grade 10 Trigonometry Formula Sheet"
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

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="note">Short Note / Theory Summary</option>
                  <option value="model_paper">O/L Model Paper</option>
                  <option value="assignment">Homework Assignment</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Select File (PDF / Word) *</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-300 text-xs"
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
                  {actionLoading ? 'Uploading...' : 'Upload File'}
                </button>
              </div>
            </form>
          </Modal>

          <ConfirmModal
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleDelete}
            title="Delete Study Material"
            message="Are you sure you want to remove this file from student access?"
            loading={actionLoading}
          />
        </main>
      </div>
    </div>
  );
};

export default StudyMaterialsManagement;
