const mongoose = require('mongoose');

const quizQuestionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctOptionIndex: { type: Number, required: true },
  marks: { type: Number, default: 1 },
  explanation: { type: String, default: '' }
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  grade: {
    type: Number,
    required: true,
    enum: [9, 10, 11]
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  category: {
    type: String,
    default: 'General'
  },
  timerMinutes: {
    type: Number,
    default: 15
  },
  totalMarks: {
    type: Number,
    default: 10
  },
  randomizeQuestions: {
    type: Boolean,
    default: true
  },
  enableAnswerReview: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  },
  questions: [quizQuestionSchema]
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
