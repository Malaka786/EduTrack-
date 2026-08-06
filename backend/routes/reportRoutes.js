const express = require('express');
const router = express.Router();
const {
  getDashboardData,
  exportStudentReport,
  exportAllStudentsReport,
  exportAttendanceReport,
  exportPaymentReport,
  exportExamReport,
  exportIncomeReport
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/dashboard', protect, authorize('admin'), getDashboardData);
router.get('/students', protect, authorize('admin'), exportAllStudentsReport);
router.get('/student/:id', protect, exportStudentReport);
router.get('/attendance', protect, authorize('admin'), exportAttendanceReport);
router.get('/payments', protect, authorize('admin'), exportPaymentReport);
router.get('/exams/:examId', protect, authorize('admin'), exportExamReport);
router.get('/income', protect, authorize('admin'), exportIncomeReport);

module.exports = router;
