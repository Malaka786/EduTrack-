const express = require('express');
const router = express.Router();
const {
  recordPayment,
  updatePayment,
  updatePaymentStatus,
  deletePayment,
  getPayments,
  getPendingFees,
  downloadReceipt
} = require('../controllers/feeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, getPayments)
  .post(protect, authorize('admin'), recordPayment);

router.route('/:id')
  .put(protect, authorize('admin'), updatePayment)
  .delete(protect, authorize('admin'), deletePayment);

router.patch('/:id/status', protect, authorize('admin'), updatePaymentStatus);

router.get('/me', protect, getPayments);
router.get('/pending', protect, authorize('admin'), getPendingFees);
router.get('/receipt/:id', protect, downloadReceipt);

module.exports = router;
