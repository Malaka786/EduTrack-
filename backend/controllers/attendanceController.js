const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// @desc    Get attendance for batch and date
// @route   GET /api/attendance
// @access  Private
const getAttendance = async (req, res, next) => {
  try {
    const { batchId, date } = req.query;

    if (!batchId || !date) {
      return res.status(400).json({ success: false, message: 'Please provide batchId and date' });
    }

    const students = await Student.find({ batch: batchId, status: 'active' }).sort({ fullName: 1 });
    const records = await Attendance.find({ batch: batchId, date });

    const recordMap = {};
    records.forEach(r => {
      recordMap[r.student.toString()] = {
        status: r.status,
        remarks: r.remarks,
        _id: r._id
      };
    });

    const attendanceList = students.map(st => ({
      studentId: st._id,
      customId: st.studentId,
      fullName: st.fullName,
      status: recordMap[st._id.toString()] ? recordMap[st._id.toString()].status : 'present',
      remarks: recordMap[st._id.toString()] ? recordMap[st._id.toString()].remarks : ''
    }));

    res.status(200).json({
      success: true,
      date,
      batchId,
      students: attendanceList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark attendance (bulk update/upsert)
// @route   POST /api/attendance/mark
// @access  Private (Admin)
const markAttendance = async (req, res, next) => {
  try {
    const { batchId, date, records } = req.body;

    if (!batchId || !date || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'Invalid attendance data payload' });
    }

    const bulkOps = records.map(r => ({
      updateOne: {
        filter: { date, batch: batchId, student: r.studentId },
        update: {
          $set: {
            status: r.status,
            remarks: r.remarks || ''
          }
        },
        upsert: true
      }
    }));

    await Attendance.bulkWrite(bulkOps);

    res.status(200).json({
      success: true,
      message: 'Attendance saved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance stats for student or batch
// @route   GET /api/attendance/stats
// @access  Private
const getAttendanceStats = async (req, res, next) => {
  try {
    const { studentId } = req.query;

    if (studentId) {
      const records = await Attendance.find({ student: studentId }).sort({ date: -1 });
      const total = records.length;
      const present = records.filter(r => r.status === 'present').length;
      const late = records.filter(r => r.status === 'late').length;
      const absent = records.filter(r => r.status === 'absent').length;
      const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 100;

      return res.status(200).json({
        success: true,
        stats: { total, present, late, absent, percentage, records }
      });
    }

    res.status(400).json({ success: false, message: 'studentId required' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAttendance,
  markAttendance,
  getAttendanceStats
};
