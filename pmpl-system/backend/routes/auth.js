const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendWelcomeEmail } = require('../utils/email');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password, role,
      vehicleNumber, vehicleType, phoneNumber, licenseNumber, address,
      badgeNumber, department, designation,
    } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    if (role === 'user' && !vehicleNumber) {
      return res.status(400).json({ message: 'Vehicle number is required for vehicle owners' });
    }

    const user = await User.create({
      name, email, password, role: role || 'user',
      vehicleNumber, vehicleType, phoneNumber, licenseNumber, address,
      badgeNumber, department, designation,
    });

    // Send welcome email (non-blocking)
    sendWelcomeEmail(email, name, role).catch(() => {});

    const token = generateToken(user._id);
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vehicleNumber: user.vehicleNumber,
        badgeNumber: user.badgeNumber,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const token = generateToken(user._id);
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vehicleNumber: user.vehicleNumber,
        badgeNumber: user.badgeNumber,
        department: user.department,
        designation: user.designation,
        phoneNumber: user.phoneNumber,
        licenseNumber: user.licenseNumber,
        address: user.address,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
