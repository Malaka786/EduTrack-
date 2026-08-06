const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const QuestionBank = require('../models/QuestionBank');
const QuestionCategory = require('../models/QuestionCategory');
const Student = require('../models/Student');
const { generateGenericReportPDF } = require('../utils/pdfGenerator');

// ================= QUESTION BANK CONTROLLERS =================

const getCategories = async (req, res, next) => {
  try {
    const { grade } = req.query;
    const query = {};
    if (grade) query.grade = Number(grade);

    const categories = await QuestionCategory.find(query).sort({ name: 1 });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, grade } = req.body;
    if (!name || !grade) {
      return res.status(400).json({ success: false, message: 'Category name and grade are required' });
    }

    const category = await QuestionCategory.create({ name, grade: Number(grade) });
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

const getQuestionBank = async (req, res, next) => {
  try {
    const { grade, category } = req.query;
    const query = {};
    if (grade) query.grade = Number(grade);
    if (category) query.category = category;

    const questions = await QuestionBank.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: questions.length, questions });
  } catch (error) {
    next(error);
  }
};

const addQuestionToBank = async (req, res, next) => {
  try {
    const { grade, category, questionText, options, correctOptionIndex, explanation } = req.body;
    if (!grade || !category || !questionText || !options || correctOptionIndex === undefined) {
      return res.status(400).json({ success: false, message: 'Please fill all required question fields' });
    }

    const question = await QuestionBank.create({
      grade: Number(grade),
      category,
      questionText,
      options,
      correctOptionIndex: Number(correctOptionIndex),
      explanation: explanation || ''
    });

    res.status(201).json({ success: true, message: 'Question added to Question Bank', question });
  } catch (error) {
    next(error);
  }
};

const deleteQuestionFromBank = async (req, res, next) => {
  try {
    await QuestionBank.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Question deleted from Question Bank' });
  } catch (error) {
    next(error);
  }
};

// ================= QUIZ ADMIN CONTROLLERS =================

const createQuiz = async (req, res, next) => {
  try {
    const {
      title,
      description,
      grade,
      batchId,
      category,
      timerMinutes,
      totalMarks,
      randomizeQuestions,
      enableAnswerReview,
      questions
    } = req.body;

    if (!title || !grade || !batchId || !questions || questions.length === 0) {
      return res.status(400).json({ success: false, message: 'Title, grade, batch, and questions are required' });
    }

    const quiz = await Quiz.create({
      title,
      description: description || '',
      grade: Number(grade),
      batch: batchId,
      category: category || 'General',
      timerMinutes: timerMinutes || 15,
      totalMarks: totalMarks || questions.length,
      randomizeQuestions: randomizeQuestions !== undefined ? randomizeQuestions : true,
      enableAnswerReview: enableAnswerReview !== undefined ? enableAnswerReview : true,
      status: 'draft',
      questions
    });

    const populated = await Quiz.findById(quiz._id).populate('batch');
    res.status(201).json({ success: true, message: 'Quiz created successfully', quiz: populated });
  } catch (error) {
    next(error);
  }
};

const getQuizzes = async (req, res, next) => {
  try {
    const { grade, batchId, status } = req.query;
    const query = {};

    if (grade) query.grade = Number(grade);
    if (batchId) query.batch = batchId;
    if (status) query.status = status;

    const quizzes = await Quiz.find(query).populate('batch').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: quizzes.length, quizzes });
  } catch (error) {
    next(error);
  }
};

const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('batch');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }
    res.status(200).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const {
      title,
      description,
      grade,
      batchId,
      category,
      timerMinutes,
      totalMarks,
      randomizeQuestions,
      enableAnswerReview,
      questions
    } = req.body;

    if (title) quiz.title = title;
    if (description !== undefined) quiz.description = description;
    if (grade) quiz.grade = Number(grade);
    if (batchId) quiz.batch = batchId;
    if (category) quiz.category = category;
    if (timerMinutes) quiz.timerMinutes = Number(timerMinutes);
    if (totalMarks) quiz.totalMarks = Number(totalMarks);
    if (randomizeQuestions !== undefined) quiz.randomizeQuestions = randomizeQuestions;
    if (enableAnswerReview !== undefined) quiz.enableAnswerReview = enableAnswerReview;
    if (questions) quiz.questions = questions;

    await quiz.save();
    const populated = await Quiz.findById(quiz._id).populate('batch');

    res.status(200).json({ success: true, message: 'Quiz updated successfully', quiz: populated });
  } catch (error) {
    next(error);
  }
};

const togglePublishQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    quiz.status = quiz.status === 'published' ? 'draft' : 'published';
    await quiz.save();

    res.status(200).json({
      success: true,
      message: `Quiz status changed to ${quiz.status.toUpperCase()}`,
      status: quiz.status
    });
  } catch (error) {
    next(error);
  }
};

const deleteQuiz = async (req, res, next) => {
  try {
    await Quiz.findByIdAndDelete(req.params.id);
    await QuizAttempt.deleteMany({ quiz: req.params.id });

    res.status(200).json({ success: true, message: 'Quiz deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ================= STUDENT QUIZ FLOW =================

const getStudentQuizzes = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const quizzes = await Quiz.find({
      batch: student.batch,
      status: 'published'
    }).populate('batch').sort({ createdAt: -1 });

    const attempts = await QuizAttempt.find({ student: student._id });

    const formattedQuizzes = quizzes.map((q) => {
      const studentAttempts = attempts.filter(a => a.quiz.toString() === q._id.toString());
      const bestScore = studentAttempts.length > 0
        ? Math.max(...studentAttempts.map(a => a.score))
        : null;

      return {
        _id: q._id,
        title: q.title,
        description: q.description,
        grade: q.grade,
        batchName: q.batch ? q.batch.name : '',
        timerMinutes: q.timerMinutes,
        totalMarks: q.totalMarks,
        questionCount: q.questions ? q.questions.length : 0,
        enableAnswerReview: q.enableAnswerReview,
        attemptCount: studentAttempts.length,
        bestScore,
        lastAttemptId: studentAttempts.length > 0 ? studentAttempts[studentAttempts.length - 1]._id : null
      };
    });

    res.status(200).json({ success: true, quizzes: formattedQuizzes });
  } catch (error) {
    next(error);
  }
};

const getQuizForStudentToTake = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz || quiz.status !== 'published') {
      return res.status(404).json({ success: false, message: 'Quiz not found or not published' });
    }

    let questionsList = quiz.questions.map((q, idx) => ({
      index: idx,
      questionText: q.questionText,
      options: q.options,
      marks: q.marks
    }));

    if (quiz.randomizeQuestions) {
      questionsList = questionsList.sort(() => Math.random() - 0.5);
    }

    res.status(200).json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        timerMinutes: quiz.timerMinutes,
        totalMarks: quiz.totalMarks,
        enableAnswerReview: quiz.enableAnswerReview,
        questions: questionsList
      }
    });
  } catch (error) {
    next(error);
  }
};

const submitQuizAttempt = async (req, res, next) => {
  try {
    const { quizId, answers, timeTakenSeconds } = req.body;
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;

    quiz.questions.forEach((q, idx) => {
      const userAns = answers ? answers.find(a => Number(a.questionIndex) === idx) : null;
      if (userAns && Number(userAns.selectedOptionIndex) === q.correctOptionIndex) {
        score += (q.marks || 1);
        correctCount++;
      } else {
        wrongCount++;
      }
    });

    const totalMarks = quiz.totalMarks || quiz.questions.length;
    const accuracy = Math.round((correctCount / quiz.questions.length) * 100);

    const attempt = await QuizAttempt.create({
      quiz: quizId,
      student: student._id,
      batch: student.batch,
      answers: answers || [],
      score,
      totalMarks,
      correctCount,
      wrongCount,
      accuracy,
      timeTakenSeconds: timeTakenSeconds || 0
    });

    // Compute rank among all attempts for this quiz
    const allAttempts = await QuizAttempt.find({ quiz: quizId }).sort({ score: -1, timeTakenSeconds: 1 });
    const rank = allAttempts.findIndex(a => a._id.toString() === attempt._id.toString()) + 1;
    attempt.rank = rank;
    await attempt.save();

    res.status(201).json({
      success: true,
      message: 'Quiz attempt submitted successfully',
      attemptId: attempt._id
    });
  } catch (error) {
    next(error);
  }
};

const getQuizAttemptResult = async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.attemptId)
      .populate('quiz')
      .populate('student')
      .populate('batch');

    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt result not found' });
    }

    if (req.user.role === 'student' && attempt.student && attempt.student.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: You can only view your own quiz attempt result' });
    }

    // Class metrics for Result Analysis
    const allAttempts = await QuizAttempt.find({ quiz: attempt.quiz._id });
    const highestScore = allAttempts.length > 0 ? Math.max(...allAttempts.map(a => a.score)) : attempt.score;
    const classAverage = allAttempts.length > 0
      ? (allAttempts.reduce((s, a) => s + a.score, 0) / allAttempts.length).toFixed(1)
      : attempt.score;

    res.status(200).json({
      success: true,
      attempt,
      analysis: {
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        rank: attempt.rank,
        highestScore,
        classAverage,
        correctCount: attempt.correctCount,
        wrongCount: attempt.wrongCount,
        accuracy: attempt.accuracy,
        timeTakenSeconds: attempt.timeTakenSeconds,
        enableAnswerReview: attempt.quiz.enableAnswerReview
      }
    });
  } catch (error) {
    next(error);
  }
};

const getQuizAttemptsForAdmin = async (req, res, next) => {
  try {
    const { quizId } = req.query;
    const query = {};
    if (quizId) query.quiz = quizId;

    const attempts = await QuizAttempt.find(query)
      .populate('student')
      .populate('quiz')
      .populate('batch')
      .sort({ score: -1, timeTakenSeconds: 1 });

    res.status(200).json({ success: true, count: attempts.length, attempts });
  } catch (error) {
    next(error);
  }
};

const exportQuizResultsPDF = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate('batch');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const attempts = await QuizAttempt.find({ quiz: quiz._id })
      .populate('student')
      .sort({ score: -1, timeTakenSeconds: 1 });

    const columns = ['Rank', 'Student ID', 'Student Name', 'Score', 'Accuracy %', 'Time Taken'];
    const rows = attempts.map((a, idx) => [
      `#${idx + 1}`,
      a.student ? a.student.studentId : 'N/A',
      a.student ? a.student.fullName : 'N/A',
      `${a.score} / ${a.totalMarks}`,
      `${a.accuracy}%`,
      `${Math.floor(a.timeTakenSeconds / 60)}m ${a.timeTakenSeconds % 60}s`
    ]);

    generateGenericReportPDF(`Quiz Result Sheet - ${quiz.title}`, columns, rows, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
