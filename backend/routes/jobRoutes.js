import { generateCoverLetter } from '../controllers/jobController.js';
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllJobs,
  createJob,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob,
  applyToJob,
  getApplicants,
} = require('../controllers/jobController');

router.get('/', getAllJobs);
router.post('/', protect, authorize('recruiter'), createJob);
router.get('/my-jobs', protect, authorize('recruiter'), getMyJobs);
router.get('/:id', getJobById);
router.patch('/:id', protect, authorize('recruiter'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);
router.post('/:jobId/apply', protect, authorize('jobSeeker'), applyToJob);
router.get('/:jobId/applicants', protect, authorize('recruiter'), getApplicants);
router.post('/:id/cover-letter', protect, authorize('jobSeeker'), generateCoverLetter);

module.exports = router;