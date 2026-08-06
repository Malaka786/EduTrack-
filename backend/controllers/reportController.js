const Student = require('../models/Student');
const Batch = require('../models/Batch');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const Exam = require('../models/Exam');
const Result = require('../models/Result');
const Notice = require('../models/Notice');
const QuizAttempt = require('../models/QuizAttempt');
const { generateStudentReportPDF, generateGenericReportPDF } = require('../utils/pdfGenerator');

// @desc    Get dashboard metrics & summary data
// @route   GET /api/reports/dashboard
// @access  Private (Admin)
const getDashboardData = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments({ status: 'active' });
    const grade9Count = await Student.countDocuments({ grade: 9, status: 'active' });
    const grade10Count = await Student.countDocuments({ grade: 10, status: 'active' });
    const grade11Count = await Student.countDocuments({ grade: 11, status: 'active' });

    // Today's classes / active batches
    const activeBatches = await Batch.find({ status: 'active' });
    
    // Monthly income for current month
    const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
    const currentYear = new Date().getFullYear();

    const monthlyPayments = await Payment.find({ month: currentMonth, year: currentYear, status: 'paid' });
    const monthlyIncome = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);

    // Pending fees count for current month
    const paidStudentIds = new Set(monthlyPayments.map(p => p.student.toString()));
    const allActiveStudents = await Student.find({ status: 'active' });
    const pendingStudents = allActiveStudents.filter(st => !paidStudentIds.has(st._id.toString()));
    const pendingCount = pendingStudents.length;

    // Upcoming Exams & Recent Notices
    const upcomingExams = await Exam.find().populate('batch').sort({ examDate: -1 }).limit(5);
    const recentNotices = await Notice.find().sort({ createdAt: -1 }).limit(5);

    // Student Growth trend (monthly creation count)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const incomeTrend = await Promise.all(
      fullMonths.map(async (m) => {
        const pays = await Payment.find({ month: m, year: currentYear, status: 'paid' });
        const total = pays.reduce((s, p) => s + p.amount, 0);
        return { month: m.substring(0, 3), amount: total };
      })
    );

    const studentGrowthTrend = await Promise.all(
      months.map(async (m, idx) => {
        const start = new Date(currentYear, idx, 1);
        const end = new Date(currentYear, idx + 1, 0, 23, 59, 59);
        const count = await Student.countDocuments({ createdAt: { $gte: start, $lte: end } });
        return { month: m, students: count };
      })
    );

    // Attendance breakdown
    const attendanceStats = {
      present: await Attendance.countDocuments({ status: 'present' }),
      late: await Attendance.countDocuments({ status: 'late' }),
      absent: await Attendance.countDocuments({ status: 'absent' })
    };

    // Exam Performance metrics
    const results = await Result.find();
    const totalExamMarks = results.reduce((sum, r) => sum + r.marksObtained, 0);
    const avgExamMark = results.length > 0 ? Math.round(totalExamMarks / results.length) : 0;
    const passedExamCount = results.filter(r => r.gradeLetter !== 'F' && r.gradeLetter !== 'W').length;
    const examPassPercentage = results.length > 0 ? Math.round((passedExamCount / results.length) * 100) : 100;

    // Quiz Participation metrics
    const quizAttempts = await QuizAttempt.find();
    const totalQuizAttempts = quizAttempts.length;
    const totalQuizScore = quizAttempts.reduce((s, q) => s + q.score, 0);
    const totalQuizMax = quizAttempts.reduce((s, q) => s + q.totalMarks, 0);
    const quizAccuracy = totalQuizMax > 0 ? Math.round((totalQuizScore / totalQuizMax) * 100) : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        grade9Count,
        grade10Count,
        grade11Count,
        todayClasses: activeBatches.length,
        monthlyIncome,
        pendingCount,
        upcomingExams,
        recentNotices,
        incomeTrend,
        studentGrowthTrend,
        attendanceStats,
        examPerformance: {
          totalResults: results.length,
          avgExamMark,
          passPercentage: examPassPercentage
        },
        quizParticipation: {
          totalAttempts: totalQuizAttempts,
          accuracy: quizAccuracy
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export Student Progress PDF Report
// @route   GET /api/reports/student/:id
// @access  Private
const exportStudentReport = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('batch');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Security check: Students can only export their own report
    if (req.user.role === 'student' && student.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: You can only access your own report' });
    }

    const attendances = await Attendance.find({ student: student._id });
    const totalClasses = attendances.length;
    const presentClasses = attendances.filter(a => a.status === 'present').length;
    const lateClasses = attendances.filter(a => a.status === 'late').length;
    const absentClasses = attendances.filter(a => a.status === 'absent').length;
    const attendancePercentage = totalClasses > 0 
      ? Math.round(((presentClasses + lateClasses) / totalClasses) * 100) 
      : 100;

    const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
    const currentYear = new Date().getFullYear();
    const currentPayment = await Payment.findOne({ student: student._id, month: currentMonth, year: currentYear, status: 'paid' });
    const feeStatus = currentPayment ? 'PAID' : 'PENDING';

    const payments = await Payment.find({ student: student._id }).sort({ createdAt: -1 });
    const results = await Result.find({ student: student._id }).populate('exam').sort({ createdAt: -1 });

    generateStudentReportPDF({
      student,
      attendanceSummary: {
        percentage: attendancePercentage,
        total: totalClasses,
        present: presentClasses,
        late: lateClasses,
        absent: absentClasses
      },
      feeStatus,
      payments,
      results
    }, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Export Attendance Report PDF
// @route   GET /api/reports/attendance
// @access  Private (Admin)
const exportAttendanceReport = async (req, res, next) => {
  try {
    const records = await Attendance.find()
      .populate('student')
      .populate('batch')
      .sort({ date: -1 })
      .limit(200);

    const columns = ['Date', 'Student ID', 'Student Name', 'Batch', 'Status'];
    const rows = records.map(r => [
      r.date,
      r.student ? r.student.studentId : 'N/A',
      r.student ? r.student.fullName : 'N/A',
      r.batch ? r.batch.name : 'N/A',
      r.status.toUpperCase()
    ]);

    generateGenericReportPDF('Attendance History Report', columns, rows, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Export Payments Report PDF
// @route   GET /api/reports/payments
// @access  Private (Admin)
const exportPaymentReport = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('student')
      .populate('batch')
      .sort({ createdAt: -1 })
      .limit(200);

    const columns = ['Receipt No', 'Date', 'Student Name', 'Month/Year', 'Amount (LKR)'];
    const rows = payments.map(p => [
      p.receiptNo,
      new Date(p.paymentDate).toLocaleDateString('en-GB'),
      p.student ? p.student.fullName : 'N/A',
      `${p.month} ${p.year}`,
      `Rs. ${p.amount.toLocaleString()}`
    ]);

    generateGenericReportPDF('Payment Log Report', columns, rows, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Export Exam Results Report PDF
// @route   GET /api/reports/exams/:examId
// @access  Private (Admin)
const exportExamReport = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.examId).populate('batch');
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const results = await Result.find({ exam: exam._id })
      .populate('student')
      .sort({ rank: 1 });

    const columns = ['Rank', 'Student ID', 'Student Name', 'Marks', 'Grade', 'Remarks'];
    const rows = results.map(r => [
      r.rank ? `#${r.rank}` : '-',
      r.student ? r.student.studentId : 'N/A',
      r.student ? r.student.fullName : 'N/A',
      `${r.marksObtained} / ${exam.totalMarks}`,
      r.gradeLetter,
      r.remarks || '-'
    ]);

    generateGenericReportPDF(`Exam Results - ${exam.title}`, columns, rows, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Export Monthly Income Report PDF
// @route   GET /api/reports/income
// @access  Private (Admin)
const exportIncomeReport = async (req, res, next) => {
  try {
    const { year } = req.query;
    const targetYear = Number(year) || new Date().getFullYear();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const rows = [];
    let totalYearly = 0;

    for (const m of months) {
      const payments = await Payment.find({ month: m, year: targetYear, status: 'paid' });
      const count = payments.length;
      const total = payments.reduce((sum, p) => sum + p.amount, 0);
      totalYearly += total;
      rows.push([m, `${targetYear}`, `${count} Payments`, `Rs. ${total.toLocaleString()}`]);
    }

    rows.push(['TOTAL', `${targetYear}`, '-', `Rs. ${totalYearly.toLocaleString()}`]);

    const columns = ['Month', 'Year', 'Transactions Recorded', 'Total Revenue'];
    generateGenericReportPDF(`Monthly Income Summary (${targetYear})`, columns, rows, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Export All Students Roster PDF
// @route   GET /api/reports/students
// @access  Private (Admin)
const exportAllStudentsReport = async (req, res, next) => {
  try {
    const students = await Student.find({ status: 'active' })
      .populate('batch')
      .sort({ grade: 1, studentId: 1 });

    const columns = ['Student ID', 'Full Name', 'Grade', 'Batch', 'Phone', 'Parent Phone'];
    const rows = students.map(s => [
      s.studentId,
      s.fullName,
      `Grade ${s.grade}`,
      s.batch ? s.batch.name : 'Unassigned',
      s.phone,
      s.parentPhone
    ]);

    generateGenericReportPDF('Enrolled Students Roster', columns, rows, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardData,
  exportStudentReport,
  exportAllStudentsReport,
  exportAttendanceReport,
  exportPaymentReport,
  exportExamReport,
  exportIncomeReport
};
