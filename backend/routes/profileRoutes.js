const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword, extractSkills } = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

// GET profile — any logged-in user can view their profile
router.get('/', protect, getProfile);

// PATCH profile — any logged-in user can update their profile
router.patch('/', protect, updateProfile);

// PATCH profile/change-password — any logged-in user can change password
router.patch('/change-password', protect, changePassword);

// POST profile/extract-skills — job seekers only
router.post('/extract-skills', protect, authorize('jobSeeker'), extractSkills);

module.exports = router;