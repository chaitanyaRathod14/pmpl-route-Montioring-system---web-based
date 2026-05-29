const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  // For users (vehicle owners)
  vehicleNumber: { type: String, uppercase: true, trim: true },
  vehicleType: { type: String, enum: ['car', 'bike', 'auto', 'truck', 'other'] },
  phoneNumber: { type: String },
  licenseNumber: { type: String },
  address: { type: String },
  // For admins (police officers)
  badgeNumber: { type: String },
  department: { type: String },
  designation: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
