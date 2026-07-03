const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' },
  restaurantSlug: { type: String, required: false },
}, { strict: false }); // Allow additional fields for backward compatibility

module.exports = mongoose.model('User', userSchema);
