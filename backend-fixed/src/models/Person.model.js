const mongoose = require('mongoose');

const personSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, trim: true },
  fatherName: { type: String, trim: true },
  cast: { type: String, trim: true },
  cnic: { type: String, trim: true },
  phone1: { type: String, trim: true },
  phone2: { type: String, trim: true },
  address: { type: String, trim: true },
  picture: { type: String },       // base64 ya URL
  signature: { type: String },     // base64 ya URL
  fingerprint: { type: String },   // base64 ya URL
  status: { type: String, default: 'active' },
  givingCredit: { type: Number, default: 0 },   // Humne unhe diya
  takingCredit: { type: Number, default: 0 },   // Unhone humse liya
}, { timestamps: true });

module.exports = mongoose.model('Person', personSchema);
