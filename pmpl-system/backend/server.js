const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const challanRoutes = require('./routes/challan');
const vehicleRoutes = require('./routes/vehicle');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Make io available in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/challans', challanRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'PMPL System Running', timestamp: new Date() });
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-admin', () => {
    socket.join('admin-room');
    console.log('Admin joined admin-room');
  });

  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  // Tinkercad simulator event: vehicle enters bus lane
  socket.on('vehicle-lane-intrusion', (data) => {
    console.log('Vehicle lane intrusion detected:', data);
    // Broadcast to admin room
    io.to('admin-room').emit('new-intrusion-alert', {
      ...data,
      timestamp: new Date(),
      status: 'pending',
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// MongoDB Connection — use 127.0.0.1 to avoid DNS issues on Windows
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pmpl_db';

console.log('Connecting to MongoDB:', MONGO_URI);

mongoose.connect(MONGO_URI, {
  serverSelectionTimeoutMS: 10000,
})
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`🚀 PMPL Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('\n❌ MongoDB connection FAILED');
    console.error('   Error:', err.message);
    console.error('\n💡 FIXES TO TRY:');
    console.error('   1. Start MongoDB service:');
    console.error('      Windows → Open Services → find MongoDB → click Start');
    console.error('      OR run in a new terminal: mongod --dbpath C:/data/db');
    console.error('   2. Or use MongoDB Atlas — update MONGO_URI in backend/.env');
    console.error('      MONGO_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/pmpl_db\n');
    process.exit(1);
  });

module.exports = { io };
