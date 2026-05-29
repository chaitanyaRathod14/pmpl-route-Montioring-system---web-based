const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/vehicles/search?q=MH12
router.get('/search', protect, adminOnly, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ users: [] });
    const users = await User.find({
      role: 'user',
      vehicleNumber: { $regex: q.toUpperCase(), $options: 'i' },
    }).select('name email vehicleNumber vehicleType phoneNumber');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
