const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notice title is required'],
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Notice content is required']
  },
  targetGrade: {
    type: String,
    enum: ['all', 'grade9', 'grade10', 'grade11'],
    default: 'all'
  },
  priority: {
    type: String,
    enum: ['normal', 'important', 'urgent'],
    default: 'normal'
  },
  postedBy: {
    type: String,
    default: 'Teacher Admin'
  }
}, { timestamps: true });

module.exports = mongoose.model('Notice', noticeSchema);
