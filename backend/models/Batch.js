const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Batch name is required'],
    trim: true
  },
  grade: {
    type: Number,
    required: [true, 'Grade is required'],
    enum: [9, 10, 11]
  },
  schedule: {
    type: String,
    required: [true, 'Schedule detail is required'],
    trim: true
  },
  monthlyFee: {
    type: Number,
    required: [true, 'Monthly fee is required'],
    min: 0
  },
  maxStudents: {
    type: Number,
    default: 50
  },
  status: {
    type: String,
    enum: ['active', 'archived'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Batch', batchSchema);
