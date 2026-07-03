const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  restaurantSlug: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

module.exports = mongoose.model('Order', orderSchema);
