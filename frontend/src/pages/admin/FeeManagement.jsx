import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { CreditCard, Plus, Download, Edit, Trash2, CheckCircle, Clock, Filter, AlertCircle } from 'lucide-react';

const FeeManagement = () => {
  const [activeTab, setActiveTab] = useState('payments'); // 'payments' | 'pending'
  const [payments, setPayments] = useState([]);
  const [pendingData, setPendingData] = useState(null);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const currentMonthStr = new Date().toLocaleString('en-US', { month: 'long' });

  // Filters
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState(2026);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    studentId: '',
    batchId: '',
    month: currentMonthStr,
    year: 2026,
    amount: 3000,
    status: 'paid',
    remarks: ''
  });

  useEffect(() => {
    fetchBatches();
    fetchStudents();
  }, []);

  useEffect(() => {
    if (activeTab === 'payments') {
      fetchPayments();
    } else {
      fetchPendingFees();
    }
  }, [activeTab, selectedGrade, selectedBatch, selectedMonth, selectedYear]);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success) setBatches(res.data.batches);
    } catch (err) {}
  };

  const fetchStudents = async () => {
    try {
      const res = await API.get('/students');
      if (res.data.success) setStudents(res.data.students);
    } catch (err) {}
  };

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await API.get('/fees', {
        params: {
          grade: selectedGrade || undefined,
          batchId: selectedBatch || undefined,
          month: selectedMonth || undefined,
          year: selectedYear || undefined
        }
      });
      if (res.data.success) setPayments(res.data.payments);
    } catch (err) {
      toast.error('Failed to load payment logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingFees = async () => {
    setLoading(true);
    try {
      const res = await API.get('/fees/pending', {
        params: {
          month: selectedMonth,
          year: selectedYear,
          batchId: selectedBatch || undefined,
          grade: selectedGrade || undefined
        }
      });
      if (res.data.success) setPendingData(res.data);
    } catch (err) {
      toast.error('Failed to load pending fee details');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = (prefillStudent = null) => {
    if (prefillStudent) {
      setFormData({
        studentId: prefillStudent._id,
        batchId: prefillStudent.batchId || (batches[0] ? batches[0]._id : ''),
        month: selectedMonth,
        year: selectedYear,
        amount: prefillStudent.monthlyFee || 3000,
        status: 'paid',
        remarks: 'Paid via Cash'
      });
    } else {
      setFormData({
        studentId: students[0] ? students[0]._id : '',
        batchId: batches[0] ? batches[0]._id : '',
        month: currentMonthStr,
        year: 2026,
        amount: 3000,
        status: 'paid',
        remarks: 'Paid via Cash'
      });
    }
    setIsAddModalOpen(true);
  };

  const openEditModal = (payment) => {
    setEditingPayment(payment);
    setFormData({
      studentId: payment.student?._id || '',
      batchId: payment.batch?._id || '',
      month: payment.month,
      year: payment.year,
      amount: payment.amount,
      status: payment.status,
      remarks: payment.remarks || ''
    });
    setIsEditModalOpen(true);
  };

  const handleStudentSelect = (stId) => {
    const st = students.find(s => s._id === stId);
    if (st) {
      setFormData({
        ...formData,
        studentId: st._id,
        batchId: st.batch ? st.batch._id : formData.batchId,
        amount: st.batch ? st.batch.monthlyFee : 3000
      });
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const res = await API.post('/fees', formData);
      if (res.data.success) {
        toast.success('Payment recorded & receipt generated!');
        setIsAddModalOpen(false);
        if (activeTab === 'payments') fetchPayments();
        else fetchPendingFees();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdatePayment = async (e) => {
    e.preventDefault();
    if (!editingPayment) return;
    setActionLoading(true);

    try {
      const res = await API.put(`/fees/${editingPayment._id}`, formData);
      if (res.data.success) {
        toast.success('Payment record updated');
        setIsEditModalOpen(false);
        fetchPayments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update payment');
    } finally {
      setActionLoading(false);
    }
  };

  const togglePaymentStatus = async (paymentId, currentStatus) => {
    const newStatus = currentStatus === 'paid' ? 'pending' : 'paid';
    try {
      const res = await API.patch(`/fees/${paymentId}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Payment status changed to ${newStatus.toUpperCase()}`);
        fetchPayments();
      }
    } catch (err) {
      toast.error('Failed to change status');
    }
  };

  const handleDeletePayment = async (paymentId) => {
    if (!window.confirm('Are you sure you want to delete this payment record?')) return;
    try {
      const res = await API.delete(`/fees/${paymentId}`);
      if (res.data.success) {
        toast.success('Payment record deleted');
        fetchPayments();
      }
    } catch (err) {
      toast.error('Failed to delete payment record');
    }
  };

  const downloadReceipt = (paymentId) => {
    const token = localStorage.getItem('edutrack_token');
    window.open(`${API.defaults.baseURL}/fees/receipt/${paymentId}?token=${token}`, '_blank');
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Tuition Fee & Payment Management" />

        <main className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Tuition Fee Ledger</h2>
              <p className="text-xs text-slate-400">Record payments, manage statuses, and track monthly pending student fees</p>
            </div>
            <button
              onClick={() => openAddModal()}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 text-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Record Fee Payment</span>
            </button>
          </div>

          {/* Navigation Tabs & Grade / Batch / Month Filter Controls */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Tabs */}
              <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setActiveTab('payments')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'payments' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Payment History
                </button>
                <button
                  onClick={() => setActiveTab('pending')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'pending' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Pending Fees Report
                </button>
              </div>

              {/* Grade & Batch Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filters:</span>
                </div>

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

                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  {months.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          {loading ? (
            <LoadingSpinner />
          ) : activeTab === 'payments' ? (
            /* Payments Table (Current Month First) */
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="p-4 bg-slate-900/60 border-b border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                <span>Displaying payments sorted by <strong>Current Month ({currentMonthStr} 2026) First</strong></span>
                <span className="text-brand-400 font-semibold">{payments.length} Total Records Found</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                      <th className="p-4">Receipt No</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Grade & Batch</th>
                      <th className="p-4">Month / Year</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {payments.length > 0 ? (
                      payments.map((p) => {
                        const isCurrent = p.month === currentMonthStr;
                        return (
                          <tr key={p._id} className={`hover:bg-slate-900/50 ${isCurrent ? 'bg-brand-500/5' : ''}`}>
                            <td className="p-4 font-mono font-bold text-emerald-400 flex items-center gap-2">
                              <span>{p.receiptNo}</span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] bg-brand-500/20 text-brand-300 border border-brand-500/30">
                                  Current
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-slate-400">{new Date(p.paymentDate).toLocaleDateString('en-GB')}</td>
                            <td className="p-4 font-semibold text-white">{p.student?.fullName || 'N/A'}</td>
                            <td className="p-4">
                              <span className="text-white font-medium">Grade {p.student?.grade || '-'}</span>
                              <span className="block text-[11px] text-slate-400">{p.batch?.name || 'Unassigned'}</span>
                            </td>
                            <td className="p-4 font-semibold text-white">{p.month} {p.year}</td>
                            <td className="p-4 font-bold text-white">Rs. {p.amount.toLocaleString()}</td>
                            <td className="p-4">
                              <button
                                onClick={() => togglePaymentStatus(p._id, p.status)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all flex items-center gap-1 ${
                                  p.status === 'paid'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-amber-500/10 hover:text-amber-400'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-emerald-500/10 hover:text-emerald-400'
                                }`}
                                title="Click to toggle status (Paid / Pending)"
                              >
                                {p.status === 'paid' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                <span>{p.status.toUpperCase()}</span>
                              </button>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => downloadReceipt(p._id)}
                                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-brand-400 hover:text-white"
                                  title="Download PDF Receipt"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => openEditModal(p)}
                                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                                  title="Edit Payment"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeletePayment(p._id)}
                                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-rose-400 hover:text-rose-300"
                                  title="Delete Payment"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="8" className="p-8 text-center text-slate-500">No payment records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Pending Fees Report */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-6 border border-slate-800">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Total Pending Students</p>
                  <h3 className="text-3xl font-extrabold text-amber-400 mt-2">{pendingData?.pendingCount || 0}</h3>
                  <p className="text-xs text-slate-500 mt-1">For {selectedMonth} {selectedYear}</p>
                </div>
                <div className="glass-card rounded-2xl p-6 border border-slate-800">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Estimated Pending Revenue</p>
                  <h3 className="text-3xl font-extrabold text-rose-400 mt-2">Rs. {(pendingData?.totalPendingAmount || 0).toLocaleString()}</h3>
                  <p className="text-xs text-slate-500 mt-1">Uncollected monthly tuition fees</p>
                </div>
              </div>

              <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                        <th className="p-4">Student ID</th>
                        <th className="p-4">Student Name</th>
                        <th className="p-4">Grade</th>
                        <th className="p-4">Batch</th>
                        <th className="p-4">Monthly Fee</th>
                        <th className="p-4">Parent Contact</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {pendingData?.students?.length > 0 ? (
                        pendingData.students.map((st) => (
                          <tr key={st._id} className="hover:bg-slate-900/50">
                            <td className="p-4 font-mono font-bold text-amber-400">{st.studentId}</td>
                            <td className="p-4 font-semibold text-white">{st.fullName}</td>
                            <td className="p-4">
                              <Badge variant={`grade${st.grade}`}>Grade {st.grade}</Badge>
                            </td>
                            <td className="p-4 text-slate-300">{st.batchName}</td>
                            <td className="p-4 font-bold text-white">Rs. {st.monthlyFee.toLocaleString()}</td>
                            <td className="p-4 text-slate-400">{st.parentPhone}</td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => openAddModal(st)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs"
                              >
                                Record Payment
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="p-8 text-center text-emerald-400 font-semibold">
                            All active students have cleared fees for {selectedMonth} {selectedYear}!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Add Payment Modal */}
          <Modal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            title="Record New Fee Payment"
          >
            <form onSubmit={handleAddPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Select Student *</label>
                <select
                  required
                  value={formData.studentId}
                  onChange={(e) => handleStudentSelect(e.target.value)}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                >
                  {students.map((st) => (
                    <option key={st._id} value={st._id}>
                      {st.fullName} ({st.studentId} - Grade {st.grade})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Batch Assignment *</label>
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Fee Month *</label>
                  <select
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    {months.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Amount (LKR) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Payment Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Remarks</label>
                  <input
                    type="text"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    placeholder="e.g. Cash payment"
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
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
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl"
                >
                  {actionLoading ? 'Processing...' : 'Submit Payment'}
                </button>
              </div>
            </form>
          </Modal>

          {/* Edit Payment Modal */}
          <Modal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            title="Edit Payment Record"
          >
            <form onSubmit={handleUpdatePayment} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Fee Month *</label>
                  <select
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    {months.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Amount (LKR) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Payment Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Remarks</label>
                  <input
                    type="text"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default FeeManagement;
