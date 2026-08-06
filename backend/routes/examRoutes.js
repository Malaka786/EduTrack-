const express = require('express');
const router = express.Router();
const {
  getExams,
  createExam,
  getExamById,
  saveExamMarks,
  getLeaderboard,
  getStudentSelfExams
} = require('../controllers/examController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, getExams)
  .post(protect, authorize('admin'), createExam);

router.get('/leaderboard/top', protect, getLeaderboard);
router.get('/student/me', protect, getStudentSelfExams);

router.route('/:id')
  .get(protect, getExamById);

router.post('/:id/marks', protect, authorize('admin'), saveExamMarks);

module.exports = router;
