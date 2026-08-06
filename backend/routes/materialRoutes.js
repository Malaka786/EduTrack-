const express = require('express');
const router = express.Router();
const {
  uploadMaterial,
  getMaterials,
  deleteMaterial
} = require('../controllers/materialController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(protect, getMaterials)
  .post(protect, authorize('admin'), upload.single('file'), uploadMaterial);

router.delete('/:id', protect, authorize('admin'), deleteMaterial);

module.exports = router;
