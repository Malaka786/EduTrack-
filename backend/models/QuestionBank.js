const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema({
  grade: {
    type: Number,
    required: true,
    enum: [9, 10, 11]
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  questionText: {
    type: String,
    required: true
  },
  options: [{
    type: String,
    required: true
  }],
  correctOptionIndex: {
    type: Number,
    required: true
  },
  explanation: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('QuestionBank', questionBankSchema);
