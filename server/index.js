const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const fs = require('fs');
require('dotenv').config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Feedback = require('./models/Feedback');

const authRoutes = require('./routes/auth');
const restaurantRoutes = require('./routes/restaurants');
const uploadRoutes = require('./routes/upload');

// Connect to MongoDB
connectDB();

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists for local fallback
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      connectSrc: ["'self'"]
    }
  }
}));

// CORS configuration
const corsOptions = {
  origin: ['http://localhost:3000', 'https://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000, // limit each IP to 2000 requests per windowMs
  message: 'Too many requests, please try again later.'
});
app.use(limiter);

// Compression for performance
app.use(compression());

// Parse JSON requests
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Backward compatible endpoints FIRST (for existing frontend)
app.get('/users', async (req, res) => {
    console.log('🔵 SERVER: Incoming GET /users request! Query:', req.query);
    const { email, password } = req.query;
    
    try {
        if (email && password) {
            // Login query
            const user = await User.findOne({ email, password }, { _id: 0, __v: 0 });
            console.log('Login user found:', user);
            return res.json(user ? [user] : []);
        }
        // Just return all users
        const users = await User.find({}, { _id: 0, __v: 0 });
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json([]);
    }
});

// Update user endpoint (PUT)
app.put('/users/:id', async (req, res) => {
    try {
        const updated = await User.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true, select: '-_id -__v' }
        );
        if (updated) {
            res.json(updated);
        } else {
            res.status(404).json({ error: 'User not found' });
        }
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete user endpoint (DELETE)
app.delete('/users/:id', async (req, res) => {
    try {
        const deleted = await User.findOneAndDelete({ id: req.params.id });
        if (deleted) {
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'User not found' });
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Create user endpoint (POST)
app.post('/users', async (req, res) => {
    try {
        const newUser = new User({
            id: String(Date.now()),
            ...req.body
        });
        await newUser.save();
        const userObj = newUser.toObject();
        delete userObj._id;
        delete userObj.__v;
        res.json(userObj);
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.use('/restaurants', restaurantRoutes); // Backward compatible restaurants

// Feedback API endpoints
app.post('/api/feedback', async (req, res) => {
  try {
      const { restaurantSlug, rating, text } = req.body;
      
      if (!restaurantSlug || !rating) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }
      
      const newFeedback = new Feedback({
        id: String(Date.now()),
        restaurantSlug,
        rating: parseInt(rating),
        text: text || '',
        createdAt: new Date().toISOString()
      });
      
      await newFeedback.save();
      
      const fbObj = newFeedback.toObject();
      delete fbObj._id;
      delete fbObj.__v;
      
      res.json({ success: true, data: fbObj });
  } catch (error) {
      console.error('Error adding feedback:', error);
      res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});

app.get('/api/feedback/:restaurantSlug', async (req, res) => {
  try {
      const { restaurantSlug } = req.params;
      const feedbacks = await Feedback.find({ restaurantSlug }, { _id: 0, __v: 0 });
      res.json({ success: true, data: feedbacks });
  } catch (error) {
      console.error('Error fetching feedbacks:', error);
      res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/upload', uploadRoutes);

// Static files
app.use((req, res, next) => {
  // Disable caching for HTML, CSS, JS files
  if (req.path.match(/\.(html|css|js)$/)) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  }
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public'), {
  maxAge: '30d', // Cache images for 30 days
  etag: false
}));

// Fallback for single page app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Menu DZ Server is running on port ${PORT}`);
  console.log(`📱 Customer Menu: http://localhost:${PORT}/customer/index.html?resto=el-gourmet`);
  console.log(`🔑 Admin Login: http://localhost:${PORT}/login.html`);
  console.log(`\n✅ Server ready for production!\n`);
});
