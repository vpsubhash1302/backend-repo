const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, trim: true, lowercase: true },
  phone:     { type: String, trim: true, default: null },
  date:      { type: String, required: true },
  time:      { type: String, required: true },
  guests:    { type: Number, required: true, min: 1, max: 20 },
  notes:     { type: String, default: null },
  status:    { type: String, default: 'confirmed', enum: ['confirmed', 'cancelled'] },
}, {
  timestamps: true,   // adds createdAt and updatedAt automatically
});

module.exports = mongoose.model('Reservation', reservationSchema);