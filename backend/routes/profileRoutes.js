const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword, extractSkills } = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

// GET /api/v1/profile — any logged-in user can view their profile
router.get('/', protect, getProfile);

// PATCH /api/v1/profile — any logged-in user can update their profile
router.patch('/', protect, updateProfile);

// PATCH /api/v1/profile/change-password — any logged-in user can change password
router.patch('/change-password', protect, changePassword);

// POST /api/v1/profile/extract-skills — job seekers only
router.post('/extract-skills', protect, authorize('jobSeeker'), extractSkills);

module.exports = router;