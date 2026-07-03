const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./server/models/User');
const Restaurant = require('./server/models/Restaurant');
const Feedback = require('./server/models/Feedback');
const Order = require('./server/models/Order');

const DB_FILE = path.join(__dirname, 'data', 'db.json');

async function migrate() {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/menu-dz';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        if (!fs.existsSync(DB_FILE)) {
            console.log('No db.json found, skipping migration.');
            process.exit(0);
        }

        const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));

        if (data.users && data.users.length > 0) {
            await User.deleteMany({});
            await User.insertMany(data.users);
            console.log(`Migrated ${data.users.length} users.`);
        }

        if (data.restaurants && data.restaurants.length > 0) {
            await Restaurant.deleteMany({});
            await Restaurant.insertMany(data.restaurants);
            console.log(`Migrated ${data.restaurants.length} restaurants.`);
        }

        if (data.feedbacks && data.feedbacks.length > 0) {
            await Feedback.deleteMany({});
            await Feedback.insertMany(data.feedbacks);
            console.log(`Migrated ${data.feedbacks.length} feedbacks.`);
        }

        if (data.orders && data.orders.length > 0) {
            await Order.deleteMany({});
            await Order.insertMany(data.orders);
            console.log(`Migrated ${data.orders.length} orders.`);
        }

        console.log('Migration complete!');
        process.exit(0);
    } catch (error) {
        console.error('Migration error:', error);
        process.exit(1);
    }
}

migrate();
