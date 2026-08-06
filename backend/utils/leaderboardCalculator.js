const Result = require('../models/Result');
const Exam = require('../models/Exam');

/**
 * Recalculates and updates rankings for all results of a given exam.
 * Returns summary stats (highest, lowest, average, passPercentage, top5)
 */
const recalculateExamRanks = async (examId) => {
  const exam = await Exam.findById(examId);
  if (!exam) return null;

  const results = await Result.find({ exam: examId })
    .populate({
      path: 'student',
      populate: { path: 'batch' }
    })
    .sort({ marksObtained: -1 });

  if (results.length === 0) {
    return {
      highest: 0,
      lowest: 0,
      average: 0,
      passPercentage: 0,
      totalStudents: 0,
      top5: []
    };
  }

  // Update ranks
  let currentRank = 1;
  for (let i = 0; i < results.length; i++) {
    if (i > 0 && results[i].marksObtained < results[i - 1].marksObtained) {
      currentRank = i + 1;
    }
    const oldRank = results[i].rank;
    const oldGrade = results[i].gradeLetter;

    results[i].rank = currentRank;

    // Grade assignment (Sri Lankan O/L grading standards)
    const score = results[i].marksObtained;
    if (score >= 75) results[i].gradeLetter = 'A';
    else if (score >= 65) results[i].gradeLetter = 'B';
    else if (score >= 55) results[i].gradeLetter = 'C';
    else if (score >= 40) results[i].gradeLetter = 'S';
    else results[i].gradeLetter = 'F';

    if (results[i].rank !== oldRank || results[i].gradeLetter !== oldGrade) {
      await results[i].save();
    }
  }

  const scores = results.map(r => r.marksObtained);
  const highest = Math.max(...scores);
  const lowest = Math.min(...scores);
  const total = scores.reduce((sum, score) => sum + score, 0);
  const average = Number((total / scores.length).toFixed(1));
  
  const passingCount = results.filter(r => r.marksObtained >= exam.passMark).length;
  const passPercentage = Number(((passingCount / results.length) * 100).toFixed(1));

  const top5 = results.slice(0, 5).map(r => ({
    rank: r.rank,
    studentId: r.student ? r.student.studentId : 'N/A',
    fullName: r.student ? r.student.fullName : 'Deleted Student',
    marksObtained: r.marksObtained,
    gradeLetter: r.gradeLetter,
    remarks: r.remarks
  }));

  return {
    highest,
    lowest,
    average,
    passPercentage,
    totalStudents: results.length,
    top5
  };
};

module.exports = { recalculateExamRanks };
