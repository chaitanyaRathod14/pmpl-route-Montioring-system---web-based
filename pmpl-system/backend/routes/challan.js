const express = require('express');
const router = express.Router();
const Challan = require('../models/Challan');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { sendChallanEmail } = require('../utils/email');

// POST /api/challans/intrusion — called by Tinkercad simulator / IoT
router.post('/intrusion', async (req, res) => {
  try {
    const {
      vehicleNumber, route, busStop, sensorId, signal, duration,
      lat, lng, apiKey,
    } = req.body;

    // Simple API key check for IoT device
    if (apiKey !== (process.env.IOT_API_KEY || 'PMPL_IOT_2024')) {
      return res.status(403).json({ message: 'Invalid API key' });
    }

    // Find vehicle owner
    const owner = await User.findOne({ vehicleNumber: vehicleNumber.toUpperCase() });

    const challan = await Challan.create({
      vehicleNumber: vehicleNumber.toUpperCase(),
      vehicleOwner: owner?._id,
      ownerEmail: owner?.email,
      ownerName: owner?.name,
      intrusionLocation: {
        route: route || 'PMPL Route 1',
        busStop: busStop || 'Unknown Stop',
        gpsCoordinates: { lat, lng },
      },
      sensorData: { sensorId, signal, duration },
      status: 'pending',
    });

    // Emit socket event to admin room
    req.io.to('admin-room').emit('new-intrusion-alert', {
      challanId: challan._id,
      challanNumber: challan.challanNumber,
      vehicleNumber: challan.vehicleNumber,
      ownerName: challan.ownerName || 'Unknown Owner',
      route: challan.intrusionLocation.route,
      busStop: challan.intrusionLocation.busStop,
      timestamp: challan.createdAt,
      sensorData: challan.sensorData,
      status: 'pending',
    });

    res.status(201).json({
      message: 'Intrusion recorded, pending admin review',
      challanId: challan._id,
      challanNumber: challan.challanNumber,
    });
  } catch (err) {
    console.error('Intrusion error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/challans — admin: all challans, user: their challans
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'user') {
      query = {
        $or: [
          { vehicleOwner: req.user._id },
          { vehicleNumber: req.user.vehicleNumber },
        ],
        status: { $in: ['approved', 'paid'] }, // Users only see approved/paid
      };
    }

    const challans = await Challan.find(query)
      .populate('approvedBy', 'name badgeNumber designation')
      .sort({ createdAt: -1 });

    res.json({ challans, total: challans.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/challans/pending — admin only
router.get('/pending', protect, adminOnly, async (req, res) => {
  try {
    const challans = await Challan.find({ status: 'pending' })
      .populate('vehicleOwner', 'name email vehicleNumber phoneNumber')
      .sort({ createdAt: -1 });
    res.json({ challans, total: challans.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/challans/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const challan = await Challan.findById(req.params.id)
      .populate('vehicleOwner', 'name email vehicleNumber phoneNumber')
      .populate('approvedBy', 'name badgeNumber designation');

    if (!challan) return res.status(404).json({ message: 'Challan not found' });

    // Users can only view approved challans for their vehicle
    if (req.user.role === 'user') {
      if (challan.status === 'pending' || challan.status === 'rejected') {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (
        challan.vehicleOwner?.toString() !== req.user._id.toString() &&
        challan.vehicleNumber !== req.user.vehicleNumber
      ) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    res.json({ challan });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/challans/:id/approve — admin only
router.put('/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const { adminRemarks, fineAmount } = req.body;
    const challan = await Challan.findById(req.params.id);

    if (!challan) return res.status(404).json({ message: 'Challan not found' });
    if (challan.status !== 'pending') {
      return res.status(400).json({ message: 'Challan already processed' });
    }

    challan.status = 'approved';
    challan.adminRemarks = adminRemarks || '';
    challan.fineAmount = fineAmount || challan.fineAmount;
    challan.approvedBy = req.user._id;
    challan.approvedAt = new Date();
    await challan.save();

    // Notify vehicle owner via socket
    if (challan.vehicleOwner) {
      req.io.to(`user-${challan.vehicleOwner}`).emit('challan-approved', {
        challanId: challan._id,
        challanNumber: challan.challanNumber,
        vehicleNumber: challan.vehicleNumber,
        fineAmount: challan.fineAmount,
        message: `Your challan ${challan.challanNumber} has been approved. Fine: ₹${challan.fineAmount}`,
      });
    }

    // Send email
    if (challan.ownerEmail) {
      const emailSent = await sendChallanEmail(
        challan,
        challan.ownerEmail,
        challan.ownerName || 'Vehicle Owner'
      );
      if (emailSent) {
        challan.emailSent = true;
        challan.emailSentAt = new Date();
        await challan.save();
      }
    }

    res.json({ message: 'Challan approved and notification sent', challan });
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/challans/:id/reject — admin only
router.put('/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    const { adminRemarks } = req.body;
    const challan = await Challan.findById(req.params.id);

    if (!challan) return res.status(404).json({ message: 'Challan not found' });
    if (challan.status !== 'pending') {
      return res.status(400).json({ message: 'Challan already processed' });
    }

    challan.status = 'rejected';
    challan.adminRemarks = adminRemarks || 'Rejected by officer';
    challan.approvedBy = req.user._id;
    challan.approvedAt = new Date();
    await challan.save();

    res.json({ message: 'Challan rejected', challan });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/challans/:id/pay — user marks as paid
router.put('/:id/pay', protect, async (req, res) => {
  try {
    const challan = await Challan.findById(req.params.id);
    if (!challan) return res.status(404).json({ message: 'Challan not found' });
    if (challan.status !== 'approved') {
      return res.status(400).json({ message: 'Challan must be approved before payment' });
    }

    challan.status = 'paid';
    challan.paidAt = new Date();
    await challan.save();

    res.json({ message: 'Payment recorded', challan });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/challans/simulate — for Tinkercad simulation from frontend
router.post('/simulate', protect, adminOnly, async (req, res) => {
  try {
    const {
      vehicleNumber, route, busStop, sensorId, signal, duration,
    } = req.body;

    const owner = await User.findOne({ vehicleNumber: vehicleNumber?.toUpperCase() });

    const challan = await Challan.create({
      vehicleNumber: vehicleNumber?.toUpperCase() || 'MH12XX9999',
      vehicleOwner: owner?._id,
      ownerEmail: owner?.email,
      ownerName: owner?.name,
      intrusionLocation: {
        route: route || 'Route 1 - Swargate to Katraj',
        busStop: busStop || 'Swargate Bus Stop',
      },
      sensorData: { sensorId: sensorId || 'SENSOR-01', signal: signal || 'HIGH', duration: duration || 5 },
      status: 'pending',
    });

    req.io.to('admin-room').emit('new-intrusion-alert', {
      challanId: challan._id,
      challanNumber: challan.challanNumber,
      vehicleNumber: challan.vehicleNumber,
      ownerName: challan.ownerName || 'Unknown Owner',
      route: challan.intrusionLocation.route,
      busStop: challan.intrusionLocation.busStop,
      timestamp: challan.createdAt,
      sensorData: challan.sensorData,
      status: 'pending',
    });

    res.status(201).json({ message: 'Simulation triggered', challan });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
