const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: {
    type: String, // YYYY-MM-DD format for easy date querying
    required: true
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late'],
    required: true,
    default: 'present'
  },
  remarks: {
    type: String,
    default: ''
  }
}, { timestamps: true });

attendanceSchema.index({ date: 1, batch: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
