const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // We will use a local fallback for development if MONGO_URI is not set
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/menu-dz';
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
