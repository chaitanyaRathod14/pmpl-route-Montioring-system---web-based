const mongoose = require('mongoose');

const challanSchema = new mongoose.Schema({
  challanNumber: {
    type: String,
    unique: true,
    default: () => `PMPL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
  },
  vehicleNumber: { type: String, required: true, uppercase: true },
  vehicleOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ownerEmail: { type: String },
  ownerName: { type: String },

  // Intrusion details
  intrusionLocation: {
    route: { type: String, required: true },
    busStop: { type: String },
    gpsCoordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  intrusionTime: { type: Date, default: Date.now },
  sensorData: {
    sensorId: { type: String },
    signal: { type: String }, // HIGH / LOW from Tinkercad
    duration: { type: Number }, // seconds in lane
  },
  imageUrl: { type: String }, // snapshot from camera

  // Challan details
  violationType: {
    type: String,
    default: 'Bus Lane Intrusion',
  },
  fineAmount: { type: Number, default: 1000 },
  description: { type: String },

  // Status workflow
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'paid'],
    default: 'pending',
  },
  adminRemarks: { type: String },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  paidAt: { type: Date },

  // Notifications
  emailSent: { type: Boolean, default: false },
  emailSentAt: { type: Date },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

challanSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Challan', challanSchema);
