const mongoose = require('mongoose');

const questionCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  grade: {
    type: Number,
    required: true,
    enum: [9, 10, 11]
  }
}, { timestamps: true });

module.exports = mongoose.model('QuestionCategory', questionCategorySchema);
