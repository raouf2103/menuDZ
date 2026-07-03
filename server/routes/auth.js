const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Backward compatible GET login (for existing login page)
router.get('/login', async (req, res) => {
    try {
        const { email, password } = req.query;
        
        const user = await User.findOne({ email: email, password: password });
        
        if (user) {
            // Strip mongoose stuff and return plain object in array
            const userObj = user.toObject();
            delete userObj._id;
            delete userObj.__v;
            res.json([userObj]); // Send array like json-server
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json([]);
    }
});

// Backward compatible GET users (for existing pages)
router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}, { _id: 0, __v: 0 });
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json([]);
    }
});

// Login route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور'
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'خطأ في البريد الإلكتروني أو كلمة المرور'
            });
        }

        // In a real app, we'd use bcrypt.compare(), but we'll keep it simple for now
        // to maintain backward compatibility with plain text passwords from old db.json
        if (user.password !== password) {
            return res.status(401).json({
                success: false,
                message: 'خطأ في البريد الإلكتروني أو كلمة المرور'
            });
        }

        // Create JWT token
        const token = jwt.sign(
            { userId: user.id, role: user.role },
            JWT_SECRET,
            { expiresIn: '30d' } // Token expires in 30 days
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.name,
                restaurantSlug: user.restaurantSlug
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء تسجيل الدخول'
        });
    }
});

module.exports = router;
