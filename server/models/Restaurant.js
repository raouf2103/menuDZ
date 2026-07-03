const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { strict: false }); // strict: false allows us to accept any JSON data from the frontend without modifying the design

module.exports = mongoose.model('Restaurant', restaurantSchema);
