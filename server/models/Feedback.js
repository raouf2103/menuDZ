const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  restaurantSlug: { type: String, required: true },
  rating: { type: Number, required: true },
  text: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

module.exports = mongoose.model('Feedback', feedbackSchema);
