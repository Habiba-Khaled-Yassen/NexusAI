const express = require('express');
const router = express.Router();
const {
  getRecommendedJobs,
  toggleSaveJob,
  getSavedJobs,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth.js');

router.get('/recommended', protect, authorize('jobSeeker'), getRecommendedJobs);
router.get('/saved', protect, authorize('jobSeeker'), getSavedJobs);
router.post('/:id/save', protect, authorize('jobSeeker'), toggleSaveJob);

module.exports = router;