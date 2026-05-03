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
router.get('/stats/summary', getAdminStats);        // GET /api/v1/admin/stats/summary
router.get('/', getAllUsers);                        // GET /api/v1/users
router.get('/:id', getUserById);                    // GET /api/v1/users/:id
router.patch('/:id/status', updateUserStatus);      // PATCH /api/v1/users/:id/status
router.delete('/:id', deleteUser);                  // DELETE /api/v1/users/:id

module.exports = router;