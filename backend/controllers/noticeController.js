const Notice = require('../models/Notice');

// @desc    Get all notices
// @route   GET /api/notices
// @access  Private
const getNotices = async (req, res, next) => {
  try {
    const { grade } = req.query;
    const query = {};

    if (grade) {
      query.targetGrade = { $in: ['all', `grade${grade}`] };
    }

    // If student logged in, filter by student's grade
    if (req.user.role === 'student' && req.user.studentProfile) {
      query.targetGrade = { $in: ['all', `grade${req.user.studentProfile.grade}`] };
    }

    const notices = await Notice.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notices.length,
      notices
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create notice
// @route   POST /api/notices
// @access  Private (Admin)
const createNotice = async (req, res, next) => {
  try {
    const { title, content, targetGrade, priority } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Please fill in title and content' });
    }

    const notice = await Notice.create({
      title,
      content,
      targetGrade: targetGrade || 'all',
      priority: priority || 'normal',
      postedBy: 'Tuition Teacher'
    });

    res.status(201).json({
      success: true,
      message: 'Notice broadcasted successfully',
      notice
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update notice
// @route   PUT /api/notices/:id
// @access  Private (Admin)
const updateNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    const { title, content, targetGrade, priority } = req.body;

    if (title) notice.title = title;
    if (content) notice.content = content;
    if (targetGrade) notice.targetGrade = targetGrade;
    if (priority) notice.priority = priority;

    await notice.save();

    res.status(200).json({
      success: true,
      message: 'Notice updated',
      notice
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notice
// @route   DELETE /api/notices/:id
// @access  Private (Admin)
const deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Notice deleted'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotices,
  createNotice,
  updateNotice,
  deleteNotice
};
