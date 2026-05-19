const express = require('express');
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getAdminStats,
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/auth');

// All routes below are Admin only
router.use(protect, authorize('admin'));

// stats MUST be before /:id to avoid conflict
router.get('/stats', getAdminStats);        // GET admin/stats/summary
router.get('/', getAllUsers);                        // GET users
router.get('/:id', getUserById);                    // GET users/:id
router.patch('/:id/status', updateUserStatus);      // PATCH users/:id/status
router.delete('/:id', deleteUser);                  // DELETE users/:id

module.exports = router;