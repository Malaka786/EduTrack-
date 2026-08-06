const express = require('express');
const router = express.Router();
const {
  getStudents,
  createStudent,
  getStudentById,
  getStudentSelfDashboard,
  getStudentSelfProfileDetails,
  updateStudentSelfProfile,
  updateStudent,
  toggleStudentStatus,
  deleteStudent
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, getStudents)
  .post(protect, authorize('admin'), createStudent);

router.get('/me/dashboard', protect, getStudentSelfDashboard);
router.route('/me/profile')
  .get(protect, getStudentSelfProfileDetails)
  .put(protect, updateStudentSelfProfile);

router.patch('/:id/status', protect, authorize('admin'), toggleStudentStatus);

router.route('/:id')
  .get(protect, getStudentById)
  .put(protect, authorize('admin'), updateStudent)
  .delete(protect, authorize('admin'), deleteStudent);

module.exports = router;
