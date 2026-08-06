const StudyMaterial = require('../models/StudyMaterial');
const path = require('path');
const fs = require('fs');

// @desc    Upload study material
// @route   POST /api/materials
// @access  Private (Admin)
const uploadMaterial = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF or document file' });
    }

    const { title, grade, batchId, category } = req.body;

    if (!title || !grade || !batchId || !category) {
      return res.status(400).json({ success: false, message: 'Please provide title, grade, batch and category' });
    }

    const fileSizeKB = (req.file.size / 1024).toFixed(1);
    const fileSizeFormatted = req.file.size > 1024 * 1024 
      ? `${(req.file.size / (1024 * 1024)).toFixed(1)} MB` 
      : `${fileSizeKB} KB`;

    const relativeUrl = `/uploads/materials/${req.file.filename}`;

    const material = await StudyMaterial.create({
      title,
      grade: Number(grade),
      batch: batchId,
      category,
      fileUrl: relativeUrl,
      fileName: req.file.originalname,
      fileSize: fileSizeFormatted,
      uploadedBy: req.user._id
    });

    const populated = await StudyMaterial.findById(material._id).populate('batch');

    res.status(201).json({
      success: true,
      message: 'Study material uploaded successfully',
      material: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all study materials with filter
// @route   GET /api/materials
// @access  Private
const getMaterials = async (req, res, next) => {
  try {
    const { grade, batchId, category } = req.query;
    const query = {};

    if (grade) query.grade = Number(grade);
    if (batchId) query.batch = batchId;
    if (category) query.category = category;

    // If logged in student, enforce Access Control
    if (req.user.role === 'student' && req.user.studentProfile) {
      const Payment = require('../models/Payment');
      const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
      const currentYear = new Date().getFullYear();

      const payment = await Payment.findOne({
        student: req.user.studentProfile._id,
        month: currentMonth,
        year: currentYear,
        status: 'paid'
      });

      if (!payment) {
        return res.status(200).json({
          success: true,
          accessDenied: true,
          reason: 'unpaid',
          message: `Access Denied: Tuition fee for ${currentMonth} ${currentYear} is pending. Please settle your payment to download study notes and papers.`,
          materials: []
        });
      }

      // Restrict strictly to student's own batch & grade
      query.grade = req.user.studentProfile.grade;
      query.batch = req.user.studentProfile.batch._id || req.user.studentProfile.batch;
    }

    const materials = await StudyMaterial.find(query)
      .populate('batch')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      accessDenied: false,
      count: materials.length,
      materials
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete study material
// @route   DELETE /api/materials/:id
// @access  Private (Admin)
const deleteMaterial = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    // Remove file from disk
    const normalizedRelativePath = material.fileUrl.replace(/^[/\\]+/, '');
    const filePath = path.join(__dirname, '..', normalizedRelativePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await StudyMaterial.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Study material deleted'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadMaterial,
  getMaterials,
  deleteMaterial
};
