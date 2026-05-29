/**
 * PMPL Demo Seeder
 * Run: node seed.js
 * Creates demo admin and user accounts
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const userSchema = new mongoose.Schema({
  name: String, email: String, password: String, role: String,
  vehicleNumber: String, vehicleType: String, phoneNumber: String,
  licenseNumber: String, address: String,
  badgeNumber: String, department: String, designation: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});
const User = mongoose.model('User', userSchema);

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pmpl_db');
  console.log('Connected to MongoDB');

  // Clear existing demo accounts
  await User.deleteMany({ email: { $in: ['admin@pmpl.com', 'user@pmpl.com', 'user2@pmpl.com'] } });

  const hashedAdmin = await bcrypt.hash('Admin@123', 12);
  const hashedUser = await bcrypt.hash('User@123', 12);

  await User.insertMany([
    {
      name: 'Inspector Rahul Sharma',
      email: 'admin@pmpl.com',
      password: hashedAdmin,
      role: 'admin',
      badgeNumber: 'PNP-2024-001',
      designation: 'Traffic Inspector',
      department: 'Pune Traffic Police',
    },
    {
      name: 'Amit Kulkarni',
      email: 'user@pmpl.com',
      password: hashedUser,
      role: 'user',
      vehicleNumber: 'MH12AB1234',
      vehicleType: 'car',
      phoneNumber: '9876543210',
      licenseNumber: 'MH-12-2020-123456',
      address: 'FC Road, Pune, Maharashtra',
    },
    {
      name: 'Priya Desai',
      email: 'user2@pmpl.com',
      password: hashedUser,
      role: 'user',
      vehicleNumber: 'MH14CD5678',
      vehicleType: 'bike',
      phoneNumber: '9123456789',
      licenseNumber: 'MH-14-2021-789012',
      address: 'Kothrud, Pune, Maharashtra',
    },
  ]);

  console.log('✅ Demo accounts created:');
  console.log('   🛡️  Admin: admin@pmpl.com / Admin@123');
  console.log('   🚗  User:  user@pmpl.com / User@123');
  console.log('   🚗  User2: user2@pmpl.com / User@123 (Vehicle: MH14CD5678)');
  mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
