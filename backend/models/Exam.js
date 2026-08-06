const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Exam title is required'],
    trim: true
  },
  grade: {
    type: Number,
    required: [true, 'Grade is required'],
    enum: [9, 10, 11]
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: [true, 'Batch is required']
  },
  examDate: {
    type: Date,
    required: [true, 'Exam date is required']
  },
  totalMarks: {
    type: Number,
    default: 100
  },
  passMark: {
    type: Number,
    default: 40
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  }
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);
