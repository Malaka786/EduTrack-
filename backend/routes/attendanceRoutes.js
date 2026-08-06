const express = require('express');
const router = express.Router();
const {
  getAttendance,
  markAttendance,
  getAttendanceStats
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, getAttendance);
router.post('/mark', protect, authorize('admin'), markAttendance);
router.get('/stats', protect, getAttendanceStats);

module.exports = router;
