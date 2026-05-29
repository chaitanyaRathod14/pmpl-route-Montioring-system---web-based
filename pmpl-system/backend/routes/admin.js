const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Challan = require('../models/Challan');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalUsers, totalChallans, pendingChallans, approvedChallans, rejectedChallans, paidChallans] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Challan.countDocuments(),
        Challan.countDocuments({ status: 'pending' }),
        Challan.countDocuments({ status: 'approved' }),
        Challan.countDocuments({ status: 'rejected' }),
        Challan.countDocuments({ status: 'paid' }),
      ]);

    const totalFines = await Challan.aggregate([
      { $match: { status: { $in: ['approved', 'paid'] } } },
      { $group: { _id: null, total: { $sum: '$fineAmount' } } },
    ]);

    res.json({
      totalUsers,
      totalChallans,
      pendingChallans,
      approvedChallans,
      rejectedChallans,
      paidChallans,
      totalFinesAmount: totalFines[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/admin/users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/admin/challans/all
router.get('/challans/all', protect, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const challans = await Challan.find(query)
      .populate('vehicleOwner', 'name email vehicleNumber phoneNumber')
      .populate('approvedBy', 'name badgeNumber')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Challan.countDocuments(query);
    res.json({ challans, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
