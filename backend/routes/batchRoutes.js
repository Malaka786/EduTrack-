const express = require('express');
const router = express.Router();
const {
  getBatches,
  createBatch,
  updateBatch,
  deleteBatch
} = require('../controllers/batchController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, getBatches)
  .post(protect, authorize('admin'), createBatch);

router.route('/:id')
  .put(protect, authorize('admin'), updateBatch)
  .delete(protect, authorize('admin'), deleteBatch);

module.exports = router;
