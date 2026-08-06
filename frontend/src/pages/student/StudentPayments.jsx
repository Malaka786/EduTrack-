import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { CreditCard, Download } from 'lucide-react';

const StudentPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await API.get('/fees/me');
      if (res.data.success) {
        setPayments(res.data.payments);
      }
    } catch (err) {
      toast.error('Failed to load payment history');
    } finally {
      setLoading(false);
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
        <Navbar title="My Payment Receipts" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Monthly Tuition Fee Receipts</h2>
              <p className="text-xs text-slate-400">View payment confirmation logs and download official PDF receipts</p>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-400 font-semibold uppercase border-b border-slate-800">
                      <th className="p-4">Receipt No</th>
                      <th className="p-4">Payment Date</th>
                      <th className="p-4">Month / Year</th>
                      <th className="p-4">Amount Paid</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">PDF Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {payments.length > 0 ? (
                      payments.map((p) => (
                        <tr key={p._id} className="hover:bg-slate-900/40">
                          <td className="p-4 font-mono font-bold text-emerald-400">{p.receiptNo}</td>
                          <td className="p-4 text-slate-400">{new Date(p.paymentDate).toLocaleDateString('en-GB')}</td>
                          <td className="p-4 font-semibold text-white">{p.month} {p.year}</td>
                          <td className="p-4 font-bold text-white">Rs. {p.amount.toLocaleString()}</td>
                          <td className="p-4">
                            <Badge variant="paid">PAID</Badge>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => downloadReceipt(p._id)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-brand-400 font-semibold rounded-lg flex items-center gap-1.5 ml-auto"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download PDF</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-slate-500">
                          No fee payment receipts found.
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

export default StudentPayments;
