const Exam = require('../models/Exam');
const Result = require('../models/Result');
const Student = require('../models/Student');
const { recalculateExamRanks } = require('../utils/leaderboardCalculator');

// @desc    Get exams list
// @route   GET /api/exams
// @access  Private
const getExams = async (req, res, next) => {
  try {
    const { grade, batchId } = req.query;
    const query = {};
    if (grade) query.grade = Number(grade);
    if (batchId) query.batch = batchId;

    const exams = await Exam.find(query)
      .populate('batch')
      .sort({ examDate: -1 });

    res.status(200).json({
      success: true,
      count: exams.length,
      exams
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create exam
// @route   POST /api/exams
// @access  Private (Admin)
const createExam = async (req, res, next) => {
  try {
    const { title, grade, batchId, examDate, totalMarks, passMark, status } = req.body;

    if (!title || !grade || !batchId || !examDate) {
      return res.status(400).json({ success: false, message: 'Please provide exam title, grade, batch and date' });
    }

    const exam = await Exam.create({
      title,
      grade,
      batch: batchId,
      examDate,
      totalMarks: totalMarks || 100,
      passMark: passMark || 40,
      status: status || 'published'
    });

    const populated = await Exam.findById(exam._id).populate('batch');

    res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      exam: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single exam with entered marks matrix & leaderboard summary
// @route   GET /api/exams/:id
// @access  Private
const getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id).populate('batch');
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    // Get active students in this batch
    const students = await Student.find({ batch: exam.batch._id, status: 'active' }).sort({ fullName: 1 });
    const existingResults = await Result.find({ exam: exam._id });

    const resultMap = {};
    existingResults.forEach(r => {
      resultMap[r.student.toString()] = r;
    });

    const studentResults = students.map(st => {
      const resRecord = resultMap[st._id.toString()];
      return {
        studentId: st._id,
        customId: st.studentId,
        fullName: st.fullName,
        marksObtained: resRecord ? resRecord.marksObtained : '',
        gradeLetter: resRecord ? resRecord.gradeLetter : '-',
        rank: resRecord ? resRecord.rank : '-',
        remarks: resRecord ? resRecord.remarks : ''
      };
    });

    // Compute leaderboard stats
    const stats = await recalculateExamRanks(exam._id);

    res.status(200).json({
      success: true,
      exam,
      students: studentResults,
      leaderboard: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Enter exam marks in bulk and auto-recalculate ranks
// @route   POST /api/exams/:id/marks
// @access  Private (Admin)
const saveExamMarks = async (req, res, next) => {
  try {
    const examId = req.params.id;
    const { results } = req.body; // Array of { studentId, marksObtained, remarks }

    if (!Array.isArray(results)) {
      return res.status(400).json({ success: false, message: 'Results payload must be an array' });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    for (const r of results) {
      if (r.marksObtained !== '' && r.marksObtained !== null && !isNaN(r.marksObtained)) {
        await Result.findOneAndUpdate(
          { exam: examId, student: r.studentId },
          {
            marksObtained: Number(r.marksObtained),
            remarks: r.remarks || ''
          },
          { upsert: true, new: true }
        );
      }
    }

    // Auto-recalculate ranks & leaderboard stats
    const leaderboardStats = await recalculateExamRanks(examId);

    res.status(200).json({
      success: true,
      message: 'Exam marks saved and ranks updated successfully',
      leaderboard: leaderboardStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard for exam or overall grade
// @route   GET /api/exams/leaderboard/top
// @access  Private
const getLeaderboard = async (req, res, next) => {
  try {
    const { examId, grade } = req.query;

    if (examId) {
      const stats = await recalculateExamRanks(examId);
      const exam = await Exam.findById(examId).populate('batch');
      return res.status(200).json({
        success: true,
        exam,
        leaderboard: stats
      });
    }

    // Latest exam leaderboard for a grade
    const query = { status: 'published' };
    if (grade) query.grade = Number(grade);

    const latestExam = await Exam.findOne(query).sort({ examDate: -1 }).populate('batch');
    if (!latestExam) {
      return res.status(200).json({
        success: true,
        exam: null,
        leaderboard: { highest: 0, lowest: 0, average: 0, passPercentage: 0, totalStudents: 0, top5: [] }
      });
    }

    const stats = await recalculateExamRanks(latestExam._id);

    res.status(200).json({
      success: true,
      exam: latestExam,
      leaderboard: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's own exam results and class leaderboards
// @route   GET /api/exams/student/me
// @access  Private (Student)
const getStudentSelfExams = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const results = await Result.find({ student: student._id })
      .populate({ path: 'exam', populate: { path: 'batch' } })
      .sort({ createdAt: -1 });

    const resultsWithLeaderboards = await Promise.all(
      results.map(async (r) => {
        if (!r.exam) return r;
        const leaderboard = await recalculateExamRanks(r.exam._id);
        return {
          _id: r._id,
          marksObtained: r.marksObtained,
          gradeLetter: r.gradeLetter,
          rank: r.rank,
          student: r.student,
          exam: r.exam,
          leaderboard
        };
      })
    );

    res.status(200).json({
      success: true,
      results: resultsWithLeaderboards
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExams,
  createExam,
  getExamById,
  saveExamMarks,
  getLeaderboard,
  getStudentSelfExams
};
