const Payment = require('../models/Payment');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const { generateFeeReceiptPDF } = require('../utils/pdfGenerator');

const MONTH_ORDER = {
  'January': 1, 'February': 2, 'March': 3, 'April': 4,
  'May': 5, 'June': 6, 'July': 7, 'August': 8,
  'September': 9, 'October': 10, 'November': 11, 'December': 12
};

// @desc    Record / Add new payment
// @route   POST /api/fees
// @access  Private (Admin)
const recordPayment = async (req, res, next) => {
  try {
    const { studentId, batchId, month, year, amount, remarks, status } = req.body;

    if (!studentId || !batchId || !month || !year || amount === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide all payment fields' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Check existing payment
    const existing = await Payment.findOne({ student: studentId, batch: batchId, month, year });
    if (existing) {
      existing.amount = amount;
      existing.status = status || 'paid';
      existing.remarks = remarks || existing.remarks;
      await existing.save();

      const populated = await Payment.findById(existing._id).populate('student').populate('batch');
      return res.status(200).json({
        success: true,
        message: 'Payment updated successfully',
        payment: populated
      });
    }

    // Generate Receipt Number
    const count = await Payment.countDocuments();
    const receiptNo = `REC-${year}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(4, '0')}`;

    const payment = await Payment.create({
      student: studentId,
      batch: batchId,
      month,
      year,
      amount,
      status: status || 'paid',
      receiptNo,
      remarks: remarks || ''
    });

    const populated = await Payment.findById(payment._id).populate('student').populate('batch');

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      payment: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit existing payment
// @route   PUT /api/fees/:id
// @access  Private (Admin)
const updatePayment = async (req, res, next) => {
  try {
    const { amount, month, year, status, remarks } = req.body;
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (amount !== undefined) payment.amount = amount;
    if (month) payment.month = month;
    if (year) payment.year = year;
    if (status) payment.status = status;
    if (remarks !== undefined) payment.remarks = remarks;

    await payment.save();

    const populated = await Payment.findById(payment._id).populate('student').populate('batch');

    res.status(200).json({
      success: true,
      message: 'Payment details updated',
      payment: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually change payment status (Paid <-> Pending)
// @route   PATCH /api/fees/:id/status
// @access  Private (Admin)
const updatePaymentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['paid', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value. Must be "paid" or "pending"' });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    payment.status = status;
    await payment.save();

    const populated = await Payment.findById(payment._id).populate('student').populate('batch');

    res.status(200).json({
      success: true,
      message: `Payment status changed to ${status.toUpperCase()}`,
      payment: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete payment record
// @route   DELETE /api/fees/:id
// @access  Private (Admin)
const deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    await payment.remove ? payment.remove() : Payment.deleteOne({ _id: payment._id });

    res.status(200).json({
      success: true,
      message: 'Payment record deleted'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payments history (Organized by Grade, Batch, Current Month First)
// @route   GET /api/fees
// @access  Private
const getPayments = async (req, res, next) => {
  try {
    const { studentId, batchId, grade, month, year, status } = req.query;
    const query = {};

    if (studentId) query.student = studentId;
    if (batchId) query.batch = batchId;
    if (month) query.month = month;
    if (year) query.year = Number(year);
    if (status) query.status = status;

    // If student logged in, force filter by student profile ID
    if (req.user.role === 'student' && req.user.studentProfile) {
      query.student = req.user.studentProfile._id;
    }

    let payments = await Payment.find(query)
      .populate('student')
      .populate('batch')
      .sort({ createdAt: -1 });

    // Filter by grade if provided
    if (grade) {
      payments = payments.filter(p => p.student && p.student.grade === Number(grade));
    }

    // Auto-mark pending for due dates check helper
    const currentMonthStr = new Date().toLocaleString('en-US', { month: 'long' });
    const currentYearNum = new Date().getFullYear();

    // Sort: Current month & year FIRST, previous months below
    payments.sort((a, b) => {
      const isACurrent = a.month === currentMonthStr && a.year === currentYearNum;
      const isBCurrent = b.month === currentMonthStr && b.year === currentYearNum;

      if (isACurrent && !isBCurrent) return -1;
      if (!isACurrent && isBCurrent) return 1;

      if (a.year !== b.year) return b.year - a.year;

      const aMonthVal = MONTH_ORDER[a.month] || 0;
      const bMonthVal = MONTH_ORDER[b.month] || 0;
      return bMonthVal - aMonthVal;
    });

    res.status(200).json({
      success: true,
      count: payments.length,
      currentMonth: currentMonthStr,
      payments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending fee status per month & batch with Auto-Pending marking after due date
// @route   GET /api/fees/pending
// @access  Private (Admin)
const getPendingFees = async (req, res, next) => {
  try {
    const { month, year, batchId, grade } = req.query;

    const currentMonthStr = month || new Date().toLocaleString('en-US', { month: 'long' });
    const currentYearNum = year ? Number(year) : new Date().getFullYear();

    const studentQuery = { status: 'active' };
    if (batchId) studentQuery.batch = batchId;
    if (grade) studentQuery.grade = Number(grade);

    const activeStudents = await Student.find(studentQuery).populate('batch');

    // Get paid student IDs for this month & year
    const paidRecords = await Payment.find({ month: currentMonthStr, year: currentYearNum, status: 'paid' });
    const paidStudentIds = new Set(paidRecords.map(p => p.student.toString()));

    const pendingStudents = [];
    let pendingCount = 0;
    let totalPendingAmount = 0;

    activeStudents.forEach(st => {
      if (!paidStudentIds.has(st._id.toString())) {
        pendingCount++;
        const fee = st.batch ? st.batch.monthlyFee : 3000;
        totalPendingAmount += fee;
        pendingStudents.push({
          _id: st._id,
          studentId: st.studentId,
          fullName: st.fullName,
          grade: st.grade,
          batchId: st.batch ? st.batch._id : null,
          batchName: st.batch ? st.batch.name : 'Unassigned',
          monthlyFee: fee,
          phone: st.phone,
          parentPhone: st.parentPhone
        });
      }
    });

    res.status(200).json({
      success: true,
      month: currentMonthStr,
      year: currentYearNum,
      pendingCount,
      totalPendingAmount,
      students: pendingStudents
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download payment receipt PDF
// @route   GET /api/fees/receipt/:id
// @access  Private
const downloadReceipt = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('student')
      .populate('batch');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    generateFeeReceiptPDF(payment, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordPayment,
  updatePayment,
  updatePaymentStatus,
  deletePayment,
  getPayments,
  getPendingFees,
  downloadReceipt
};
