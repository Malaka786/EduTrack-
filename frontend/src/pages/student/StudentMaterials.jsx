import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { FileText, Download, Lock, CreditCard } from 'lucide-react';

const StudentMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [accessDenied, setAccessDenied] = useState(false);
  const [deniedMessage, setDeniedMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const res = await API.get('/materials');
      if (res.data.success) {
        if (res.data.accessDenied) {
          setAccessDenied(true);
          setDeniedMessage(res.data.message);
        } else {
          setMaterials(res.data.materials);
        }
      }
    } catch (err) {
      toast.error('Failed to load study materials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="My Study Materials" />

        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Course Materials & Download Center</h2>
              <p className="text-xs text-slate-400">Access short notes, model paper answers, and revision sheets for your batch</p>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : accessDenied ? (
            /* Access Denied Warning Card */
            <div className="bg-slate-900 rounded-3xl p-8 border border-amber-500/30 text-center max-w-2xl mx-auto space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 mx-auto flex items-center justify-center border border-amber-500/20">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Study Materials Locked</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {deniedMessage || 'Tuition fee payment for the current month is pending. Please clear your fee to unlock access.'}
                </p>
              </div>
              <div className="pt-2">
                <Link
                  to="/student/payments"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-amber-600/30 transition-all"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>View Fee Payment Log</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {materials.length > 0 ? (
                materials.map((m) => (
                  <div key={m._id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant={`grade${m.grade}`}>Grade {m.grade}</Badge>
                        <span className="text-xs font-semibold uppercase text-brand-400">
                          {m.category.replace('_', ' ')}
                        </span>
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

                    <div className="pt-4 border-t border-slate-800/80">
                      <a
                        href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${m.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-brand-600/30 transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download PDF Note</span>
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 glass-card rounded-2xl p-12 text-center text-slate-500 text-xs">
                  No study materials uploaded for your grade yet.
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentMaterials;
