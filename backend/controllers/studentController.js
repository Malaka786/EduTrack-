const Student = require('../models/Student');
const User = require('../models/User');
const Batch = require('../models/Batch');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const Result = require('../models/Result');

// @desc    Get all students with search & filter
// @route   GET /api/students
// @access  Private (Admin)
const getStudents = async (req, res, next) => {
  try {
    const { search, grade, batch, status } = req.query;

    const query = {};

    if (grade) query.grade = Number(grade);
    if (batch) query.batch = batch;
    if (status) query.status = status;

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { parentPhone: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await Student.find(query)
      .populate('batch')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new student (Admin only)
// @route   POST /api/students
// @access  Private (Admin)
const createStudent = async (req, res, next) => {
  try {
    const {
      studentId,
      fullName,
      email,
      password,
      grade,
      batchId,
      gender,
      dob,
      phone,
      address,
      parentName,
      parentPhone,
      teacherNotes
    } = req.body;

    if (!studentId || !fullName || !grade || !batchId || !phone || !parentName || !parentPhone) {
      return res.status(400).json({ success: false, message: 'Please fill in all required fields' });
    }

    // Check existing studentId
    const existingId = await Student.findOne({ studentId: studentId.trim().toUpperCase() });
    if (existingId) {
      return res.status(400).json({ success: false, message: 'Student ID already exists' });
    }

    // Generate student login email if not provided
    const userEmail = email ? email.toLowerCase() : `${studentId.toLowerCase()}@edutrack.lk`;

    // Check duplicate user email
    const existingUser = await User.findOne({ email: userEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email/Student login ID already in use' });
    }

    // Create User account
    const user = await User.create({
      email: userEmail,
      password: password || 'student123',
      role: 'student'
    });

    // Create Student profile
    const student = await Student.create({
      user: user._id,
      studentId: studentId.trim().toUpperCase(),
      fullName,
      grade,
      batch: batchId,
      gender: gender || 'Male',
      dob: dob || null,
      phone,
      address: address || '',
      parentName,
      parentPhone,
      status: 'active',
      teacherNotes: teacherNotes || ''
    });

    // Update user link
    user.studentProfile = student._id;
    await user.save();

    const populatedStudent = await Student.findById(student._id).populate('batch');

    res.status(201).json({
      success: true,
      message: 'Student account created successfully',
      student: populatedStudent
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student details with profile statistics
// @route   GET /api/students/:id
// @access  Private (Admin & Student)
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('batch')
      .populate('user', 'email role');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Check ownership if student role
    if (req.user.role === 'student' && String(req.user.studentProfile._id) !== String(student._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this profile' });
    }

    // Attendance summary
    const attendances = await Attendance.find({ student: student._id }).sort({ date: -1 });
    const totalClasses = attendances.length;
    const presentClasses = attendances.filter(a => a.status === 'present').length;
    const lateClasses = attendances.filter(a => a.status === 'late').length;
    const absentClasses = attendances.filter(a => a.status === 'absent').length;
    const attendancePercentage = totalClasses > 0 
      ? Math.round(((presentClasses + lateClasses) / totalClasses) * 100) 
      : 100;

    // Payment history
    const payments = await Payment.find({ student: student._id }).sort({ createdAt: -1 });

    // Exam Results
    const results = await Result.find({ student: student._id })
      .populate('exam')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      student,
      stats: {
        attendance: {
          totalClasses,
          presentClasses,
          lateClasses,
          absentClasses,
          percentage: attendancePercentage,
          history: attendances
        },
        payments,
        results
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
// @access  Private (Admin)
const updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const {
      fullName,
      grade,
      batchId,
      gender,
      dob,
      phone,
      address,
      parentName,
      parentPhone,
      status,
      teacherNotes
    } = req.body;

    if (fullName) student.fullName = fullName;
    if (grade) student.grade = grade;
    if (batchId) student.batch = batchId;
    if (gender) student.gender = gender;
    if (dob) student.dob = dob;
    if (phone) student.phone = phone;
    if (address !== undefined) student.address = address;
    if (parentName) student.parentName = parentName;
    if (parentPhone) student.parentPhone = parentPhone;
    if (status) student.status = status;
    if (teacherNotes !== undefined) student.teacherNotes = teacherNotes;

    await student.save();

    const updatedStudent = await Student.findById(student._id).populate('batch');

    res.status(200).json({
      success: true,
      message: 'Student profile updated',
      student: updatedStudent
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle student active/inactive status
// @route   PATCH /api/students/:id/status
// @access  Private (Admin)
const toggleStudentStatus = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    student.status = student.status === 'active' ? 'inactive' : 'active';
    await student.save();

    res.status(200).json({
      success: true,
      message: `Student status changed to ${student.status.toUpperCase()}`,
      status: student.status
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student & associated User account
// @route   DELETE /api/students/:id
// @access  Private (Admin)
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await User.findByIdAndDelete(student.user);
    await Student.findByIdAndDelete(student._id);
    await Attendance.deleteMany({ student: student._id });
    await Payment.deleteMany({ student: student._id });
    await Result.deleteMany({ student: student._id });

    res.status(200).json({
      success: true,
      message: 'Student and related records deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in student dashboard stats & notices
// @route   GET /api/students/me/dashboard
// @access  Private (Student)
const getStudentSelfDashboard = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('batch');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const Notice = require('../models/Notice');
    const notices = await Notice.find({
      $or: [
        { targetGrade: 'all' },
        { targetGrade: `grade${student.grade}` }
      ]
    }).sort({ createdAt: -1 }).limit(5);

    const attendances = await Attendance.find({ student: student._id });
    const totalClasses = attendances.length;
    const present = attendances.filter(a => a.status === 'present' || a.status === 'late').length;
    const absent = attendances.filter(a => a.status === 'absent').length;
    const attendancePercentage = totalClasses > 0 ? Math.round((present / totalClasses) * 100) : 100;

    const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
    const currentYear = new Date().getFullYear();
    const payment = await Payment.findOne({ student: student._id, month: currentMonth, year: currentYear });
    const feeStatus = payment ? payment.status : 'pending';

    const Exam = require('../models/Exam');
    const upcomingExamsList = await Exam.find({ batch: student.batch._id, status: 'published' })
      .populate('batch')
      .sort({ examDate: 1 });

    const upcomingExams = upcomingExamsList.map((ex) => {
      const examDateObj = new Date(ex.examDate);
      const today = new Date();
      const diffTime = examDateObj - today;
      const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      return {
        _id: ex._id,
        title: ex.title,
        examDate: ex.examDate,
        formattedDate: examDateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        formattedTime: '08:30 AM - 11:30 AM',
        batchName: ex.batch ? ex.batch.name : 'All Batches',
        totalMarks: ex.totalMarks,
        passMark: ex.passMark,
        daysRemaining
      };
    });

    const latestResult = await Result.findOne({ student: student._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      student,
      notices,
      upcomingExams,
      stats: {
        attendance: { percentage: attendancePercentage, present, absent },
        feeStatus,
        latestRank: latestResult ? latestResult.rank : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed student self profile, attendance calendar & achievement badges
// @route   GET /api/students/me/profile
// @access  Private (Student)
const getStudentSelfProfileDetails = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('batch');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const user = await User.findById(req.user._id);

    // Attendance Calendar Records
    const attendances = await Attendance.find({ student: student._id }).sort({ date: -1 });
    const attendanceCalendar = attendances.map(a => ({
      _id: a._id,
      date: a.date,
      dateStr: new Date(a.date).toISOString().split('T')[0],
      status: a.status,
      remarks: a.remarks || ''
    }));

    const totalClasses = attendances.length;
    const presentCount = attendances.filter(a => a.status === 'present').length;
    const lateCount = attendances.filter(a => a.status === 'late').length;
    const absentCount = attendances.filter(a => a.status === 'absent').length;
    const attendancePercentage = totalClasses > 0 ? Math.round(((presentCount + lateCount) / totalClasses) * 100) : 100;

    // Exam Results & Quiz Attempts for Badges
    const QuizAttempt = require('../models/QuizAttempt');
    const quizAttempts = await QuizAttempt.find({ student: student._id });
    const examResults = await Result.find({ student: student._id }).sort({ createdAt: 1 });

    // Calculate Achievement Badges
    const badges = [
      {
        id: 'full_attendance',
        title: 'Full Attendance',
        description: 'Maintained 95%+ attendance across all tuition classes',
        unlocked: attendancePercentage >= 95 && totalClasses >= 1,
        icon: 'CalendarCheck',
        category: 'Attendance'
      },
      {
        id: 'top_5_performer',
        title: 'Top 5 Performer',
        description: 'Secured a rank among the top 5 students in an exam or quiz',
        unlocked: examResults.some(r => r.rank <= 5) || quizAttempts.some(q => q.rank <= 5),
        icon: 'Award',
        category: 'Academic'
      },
      {
        id: 'quiz_champion',
        title: 'Quiz Champion',
        description: 'Achieved Rank #1 in a batch online quiz evaluation',
        unlocked: quizAttempts.some(q => q.rank === 1) || examResults.some(r => r.rank === 1),
        icon: 'Crown',
        category: 'Competition'
      },
      {
        id: 'perfect_score',
        title: 'Perfect Score',
        description: 'Scored 100% full marks in a quiz or examination',
        unlocked: quizAttempts.some(q => q.score === q.totalMarks) || examResults.some(r => r.marksObtained === r.totalMarks),
        icon: 'Target',
        category: 'Excellence'
      },
      {
        id: 'most_improved',
        title: 'Most Improved Student',
        description: 'Demonstrated consistent grade improvement over consecutive evaluations',
        unlocked: examResults.length >= 2 && examResults[examResults.length - 1].marksObtained > examResults[0].marksObtained,
        icon: 'TrendingUp',
        category: 'Growth'
      }
    ];

    res.status(200).json({
      success: true,
      profile: {
        _id: student._id,
        studentId: student.studentId,
        fullName: student.fullName,
        grade: student.grade,
        batchName: student.batch ? student.batch.name : 'Unassigned',
        gender: student.gender,
        dob: student.dob,
        phone: student.phone,
        email: user.email,
        address: student.address || '',
        parentName: student.parentName,
        parentPhone: student.parentPhone,
        profilePicture: student.profilePicture || ''
      },
      attendanceCalendar,
      attendanceStats: {
        total: totalClasses,
        present: presentCount,
        late: lateCount,
        absent: absentCount,
        percentage: attendancePercentage
      },
      badges
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged in student personal information (phone, email, address, profile picture)
// @route   PUT /api/students/me/profile
// @access  Private (Student)
const updateStudentSelfProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const { phone, address, profilePicture, email } = req.body;

    if (phone) student.phone = phone;
    if (address !== undefined) student.address = address;
    if (profilePicture !== undefined) student.profilePicture = profilePicture;
    await student.save();

    if (email) {
      await User.findByIdAndUpdate(req.user._id, { email: email.toLowerCase() });
    }

    res.status(200).json({
      success: true,
      message: 'Student profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  createStudent,
  getStudentById,
  getStudentSelfDashboard,
  getStudentSelfProfileDetails,
  updateStudentSelfProfile,
  updateStudent,
  toggleStudentStatus,
  deleteStudent
};
