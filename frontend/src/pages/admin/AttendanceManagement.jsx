import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { CalendarCheck, Save, CheckCircle, Clock, XCircle } from 'lucide-react';

const AttendanceManagement = () => {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    if (selectedBatch && selectedDate) {
      fetchAttendance();
    }
  }, [selectedBatch, selectedDate]);

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      if (res.data.success && res.data.batches.length > 0) {
        setBatches(res.data.batches);
        setSelectedBatch(res.data.batches[0]._id);
      }
    } catch (err) {
      toast.error('Failed to load batches');
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await API.get('/attendance', {
        params: { batchId: selectedBatch, date: selectedDate }
      });
      if (res.data.success) {
        setStudents(res.data.students);
      }
    } catch (err) {
      toast.error('Failed to load attendance roster');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId, newStatus) => {
    setStudents(prev => prev.map(st => st.studentId === studentId ? { ...st, status: newStatus } : st));
  };

  const handleRemarksChange = (studentId, newRemarks) => {
    setStudents(prev => prev.map(st => st.studentId === studentId ? { ...st, remarks: newRemarks } : st));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    try {
      const records = students.map(st => ({
        studentId: st.studentId,
        status: st.status,
        remarks: st.remarks
      }));

      const res = await API.post('/attendance/mark', {
        batchId: selectedBatch,
        date: selectedDate,
        records
      });

      if (res.data.success) {
        toast.success('Attendance saved successfully');
      }
    } catch (err) {
      toast.error('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students.filter(s => s.status === 'present').length;
  const lateCount = students.filter(s => s.status === 'late').length;
  const absentCount = students.filter(s => s.status === 'absent').length;

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Attendance Marking" />

        <main className="p-8 space-y-6">
          {/* Controls Bar */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Batch</label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  {batches.map((b) => (
                    <option key={b._id} value={b._id}>{b.name} (Grade {b.grade})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Class Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {/* Quick Counters & Save Button */}
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
              <div className="flex items-center gap-3 text-xs">
                <span className="text-emerald-400 font-bold">Present: {presentCount}</span>
                <span className="text-amber-400 font-bold">Late: {lateCount}</span>
                <span className="text-rose-400 font-bold">Absent: {absentCount}</span>
              </div>

              <button
                onClick={handleSaveAttendance}
                disabled={saving || students.length === 0}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 text-xs transition-all"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
              </button>
            </div>
          </div>

          {/* Roster Table */}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                      <th className="p-4">Student ID</th>
                      <th className="p-4">Full Name</th>
                      <th className="p-4">Attendance Status</th>
                      <th className="p-4">Remarks / Late Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {students.length > 0 ? (
                      students.map((st) => (
                        <tr key={st.studentId} className="hover:bg-slate-900/40 transition-colors">
                          <td className="p-4 font-mono font-bold text-brand-400">{st.customId}</td>
                          <td className="p-4 font-semibold text-white">{st.fullName}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleStatusChange(st.studentId, 'present')}
                                className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all ${
                                  st.status === 'present'
                                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                                }`}
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Present</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleStatusChange(st.studentId, 'late')}
                                className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all ${
                                  st.status === 'late'
                                    ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>Late</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleStatusChange(st.studentId, 'absent')}
                                className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all ${
                                  st.status === 'absent'
                                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                                }`}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Absent</span>
                              </button>
                            </div>
                          </td>
                          <td className="p-4">
                            <input
                              type="text"
                              placeholder="e.g. 15 mins late"
                              value={st.remarks || ''}
                              onChange={(e) => handleRemarksChange(st.studentId, e.target.value)}
                              className="w-full max-w-xs p-1.5 bg-slate-900 border border-slate-700/80 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-brand-500"
                            />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="p-8 text-center text-slate-500">
                          No students enrolled in this batch.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AttendanceManagement;
