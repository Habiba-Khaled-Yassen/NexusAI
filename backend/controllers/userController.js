const User = require('../models/User');
const JobPost = require('../models/JobPost');
const Application = require('../models/Application');

// ─── GET /api/v1/users ────────────────────────────────────────────────────────
// Admin only. Returns paginated list, filterable by role and status.
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password -resetPasswordToken -resetPasswordExpire')
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    res.status(200).json({ success: true, total, page: Number(page), users });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/v1/users/:id ────────────────────────────────────────────────────
// Admin only. Returns a single user by ID.
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      '-password -resetPasswordToken -resetPasswordExpire'
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/v1/users/:id/status ──────────────────────────────────────────
// Admin only. Approves, rejects, or resets a user's status.
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowed = ['approved', 'rejected', 'pending'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${allowed.join(', ')}`,
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-password -resetPasswordToken -resetPasswordExpire');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/v1/users/:id ─────────────────────────────────────────────────
// Admin only. Permanently deletes a user account.
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Application.deleteMany({ user: req.params.id });
    await JobPost.deleteMany({ createdBy: req.params.id });
    await user.deleteOne();

    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/v1/admin/stats ──────────────────────────────────────────────────
// Admin only. Platform-wide statistics via aggregation pipelines.
exports.getAdminStats = async (req, res, next) => {
  try {
    // Users grouped by role
    const usersByRoleRaw = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);
    const usersByRole = usersByRoleRaw.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    // Jobs grouped by status
    const jobsByStatusRaw = await JobPost.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const jobsByStatus = jobsByStatusRaw.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    // Applications grouped by status
    const appsByStatusRaw = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const appsByStatus = appsByStatusRaw.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    // Top 5 jobs by number of applications
    const topJobs = await Application.aggregate([
      { $group: { _id: '$job', applicationCount: { $sum: 1 } } },
      { $sort: { applicationCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'jobposts',
          localField: '_id',
          foreignField: '_id',
          as: 'jobInfo',
        },
      },
      { $unwind: '$jobInfo' },
      {
        $project: {
          _id: 1,
          applicationCount: 1,
          title: '$jobInfo.title',
          company: '$jobInfo.company',
        },
      },
    ]);

    res.status(200).json({
      success: true,
      stats: { usersByRole, jobsByStatus, appsByStatus, topJobs },
    });
  } catch (err) {
    next(err);
  }
};