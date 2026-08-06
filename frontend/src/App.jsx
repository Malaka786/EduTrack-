import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Auth Pages
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';

// Common Components
import ProtectedRoute from './components/common/ProtectedRoute';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import StudentProfileView from './pages/admin/StudentProfileView';
import BatchManagement from './pages/admin/BatchManagement';
import AttendanceManagement from './pages/admin/AttendanceManagement';
import FeeManagement from './pages/admin/FeeManagement';
import ExamManagement from './pages/admin/ExamManagement';
import StudyMaterialsManagement from './pages/admin/StudyMaterialsManagement';
import NoticeManagement from './pages/admin/NoticeManagement';
import ReportsPage from './pages/admin/ReportsPage';

import QuizManagement from './pages/admin/QuizManagement';
import QuestionBankManagement from './pages/admin/QuestionBankManagement';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentExams from './pages/student/StudentExams';
import StudentPerformance from './pages/student/StudentPerformance';
import StudentMaterials from './pages/student/StudentMaterials';
import StudentPayments from './pages/student/StudentPayments';
import ContactTeacher from './pages/student/ContactTeacher';
import StudentQuizzes from './pages/student/StudentQuizzes';
import TakeQuiz from './pages/student/TakeQuiz';
import QuizResult from './pages/student/QuizResult';

const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f8fafc',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            fontSize: '13px'
          }
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<StudentManagement />} />
            <Route path="/admin/students/:id" element={<StudentProfileView />} />
            <Route path="/admin/batches" element={<BatchManagement />} />
            <Route path="/admin/attendance" element={<AttendanceManagement />} />
            <Route path="/admin/fees" element={<FeeManagement />} />
            <Route path="/admin/exams" element={<ExamManagement />} />
            <Route path="/admin/quizzes" element={<QuizManagement />} />
            <Route path="/admin/question-bank" element={<QuestionBankManagement />} />
            <Route path="/admin/materials" element={<StudyMaterialsManagement />} />
            <Route path="/admin/notices" element={<NoticeManagement />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
          </Route>

          {/* Student Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="student" />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/profile" element={<StudentProfile />} />
            <Route path="/student/quizzes" element={<StudentQuizzes />} />
            <Route path="/student/quiz/:id" element={<TakeQuiz />} />
            <Route path="/student/quiz-result/:attemptId" element={<QuizResult />} />
            <Route path="/student/exams" element={<StudentExams />} />
            <Route path="/student/performance" element={<StudentPerformance />} />
            <Route path="/student/materials" element={<StudentMaterials />} />
            <Route path="/student/payments" element={<StudentPayments />} />
            <Route path="/student/contact" element={<ContactTeacher />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
