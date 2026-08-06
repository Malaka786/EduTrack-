import React from 'react';
import Navbar from '../../components/common/Navbar';
import Sidebar from '../../components/common/Sidebar';
import { Phone, Mail, MapPin, Clock, Award, CheckCircle, GraduationCap } from 'lucide-react';

const ContactTeacher = () => {
  const teacherInfo = {
    name: 'Mr. Heshan Malaka',
    title: 'Senior O/L Mathematics Specialist',
    qualification: 'B.Sc. (Hons) Mathematics - University of Colombo',
    experience: '8+ Years Teaching Experience',
    phone: '+94 77 123 4567',
    email: 'heshanmalaka12@gmail.com',
    about: 'Dedicated Sri Lankan Ordinary Level (O/L) Mathematics Educator. Specialized in simplified problem-solving techniques, model paper revisions, and individual student progress tracking for Grade 9, 10, and 11 students.',
    hallAddress: 'EduTrack Main Tuition Complex, Nugegoda / Kandy Road, Colombo',
    officeHours: 'Monday - Saturday: 8:00 AM - 6:00 PM'
  };

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar title="Contact Tuition Teacher" />

        <main className="p-8 max-w-4xl mx-auto space-y-6">
          {/* Main Card */}
          <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 space-y-8">
            {/* Header / Avatar Profile */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-slate-800 pb-8">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-tr from-brand-600 to-blue-500 flex items-center justify-center text-4xl font-extrabold text-white shadow-xl shadow-brand-600/20 border-2 border-slate-700">
                <GraduationCap className="w-16 h-16 text-white" />
              </div>

              <div className="space-y-2 text-center sm:text-left flex-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-semibold rounded-full">
                  <Award className="w-3.5 h-3.5" />
                  <span>{teacherInfo.qualification}</span>
                </div>
                <h2 className="text-2xl font-extrabold text-white tracking-tight">{teacherInfo.name}</h2>
                <p className="text-sm font-medium text-slate-400">{teacherInfo.title}</p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-2">
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    {teacherInfo.experience}
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Over 500+ A-Grade Alumni
                  </span>
                </div>
              </div>
            </div>

            {/* About Section */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">About Teacher</h3>
              <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                {teacherInfo.about}
              </p>
            </div>

            {/* Contact Action Buttons */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Direct Contacts</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Phone Link */}
                <a
                  href={`tel:${teacherInfo.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-4 p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-brand-500/50 rounded-2xl transition-all group"
                >
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold uppercase">Call / WhatsApp</p>
                    <p className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {teacherInfo.phone}
                    </p>
                  </div>
                </a>

                {/* Email Link */}
                <a
                  href={`mailto:${teacherInfo.email}`}
                  className="flex items-center gap-4 p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-brand-500/50 rounded-2xl transition-all group"
                >
                  <div className="p-3 bg-brand-500/10 text-brand-400 rounded-xl group-hover:scale-110 transition-transform">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold uppercase">Email Address</p>
                    <p className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                      {teacherInfo.email}
                    </p>
                  </div>
                </a>
              </div>
            </div>

            {/* Location & Office Hours */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800 text-xs">
              <div className="flex items-start gap-3 text-slate-400">
                <MapPin className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-300">Tuition Hall Location</p>
                  <p>{teacherInfo.hallAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-slate-400">
                <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-300">Office & Consultation Hours</p>
                  <p>{teacherInfo.officeHours}</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ContactTeacher;
