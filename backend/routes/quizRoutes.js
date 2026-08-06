const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  getQuestionBank,
  addQuestionToBank,
  deleteQuestionFromBank,
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  togglePublishQuiz,
  deleteQuiz,
  getStudentQuizzes,
  getQuizForStudentToTake,
  submitQuizAttempt,
  getQuizAttemptResult,
  getQuizAttemptsForAdmin,
  exportQuizResultsPDF
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Question Bank Routes
router.route('/question-bank/categories')
  .get(protect, getCategories)
  .post(protect, authorize('admin'), createCategory);

router.route('/question-bank')
  .get(protect, getQuestionBank)
  .post(protect, authorize('admin'), addQuestionToBank);

router.delete('/question-bank/:id', protect, authorize('admin'), deleteQuestionFromBank);

// Quiz Admin Routes
router.route('/')
  .get(protect, getQuizzes)
  .post(protect, authorize('admin'), createQuiz);

router.route('/:id')
  .get(protect, getQuizById)
  .put(protect, authorize('admin'), updateQuiz)
  .delete(protect, authorize('admin'), deleteQuiz);

router.patch('/:id/publish', protect, authorize('admin'), togglePublishQuiz);

// Quiz Attempts & Export for Admin
router.get('/admin/attempts', protect, authorize('admin'), getQuizAttemptsForAdmin);
router.get('/admin/export/:quizId', protect, authorize('admin'), exportQuizResultsPDF);

// Student Quiz Routes
router.get('/student/available', protect, getStudentQuizzes);
router.get('/student/take/:id', protect, getQuizForStudentToTake);
router.post('/student/submit', protect, submitQuizAttempt);
router.get('/student/result/:attemptId', protect, getQuizAttemptResult);

module.exports = router;
