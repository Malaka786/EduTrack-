const Batch = require('../models/Batch');
const Student = require('../models/Student');

// @desc    Get all batches
// @route   GET /api/batches
// @access  Private
const getBatches = async (req, res, next) => {
  try {
    const { grade } = req.query;
    const query = {};
    if (grade) query.grade = Number(grade);

    const batches = await Batch.find(query).sort({ grade: 1, name: 1 });

    // Include student counts for each batch
    const batchesWithCounts = await Promise.all(
      batches.map(async (batch) => {
        const studentCount = await Student.countDocuments({ batch: batch._id, status: 'active' });
        return {
          ...batch.toObject(),
          studentCount
        };
      })
    );

    res.status(200).json({
      success: true,
      count: batchesWithCounts.length,
      batches: batchesWithCounts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create batch
// @route   POST /api/batches
// @access  Private (Admin)
const createBatch = async (req, res, next) => {
  try {
    const { name, grade, schedule, monthlyFee, maxStudents } = req.body;

    if (!name || !grade || !schedule || monthlyFee === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide all required batch details' });
    }

    const batch = await Batch.create({
      name,
      grade,
      schedule,
      monthlyFee,
      maxStudents: maxStudents || 50
    });

    res.status(201).json({
      success: true,
      message: 'Batch created successfully',
      batch
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update batch
// @route   PUT /api/batches/:id
// @access  Private (Admin)
const updateBatch = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    const { name, grade, schedule, monthlyFee, maxStudents, status } = req.body;

    if (name) batch.name = name;
    if (grade) batch.grade = grade;
    if (schedule) batch.schedule = schedule;
    if (monthlyFee !== undefined) batch.monthlyFee = monthlyFee;
    if (maxStudents !== undefined) batch.maxStudents = maxStudents;
    if (status) batch.status = status;

    await batch.save();

    res.status(200).json({
      success: true,
      message: 'Batch updated successfully',
      batch
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete batch
// @route   DELETE /api/batches/:id
// @access  Private (Admin)
const deleteBatch = async (req, res, next) => {
  try {
    const studentCount = await Student.countDocuments({ batch: req.params.id });
    if (studentCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete batch. ${studentCount} students are currently assigned to this batch.`
      });
    }

    const batch = await Batch.findByIdAndDelete(req.params.id);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Batch deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBatches,
  createBatch,
  updateBatch,
  deleteBatch
};
