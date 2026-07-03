const express = require('express');
const Restaurant = require('../models/Restaurant');
const router = express.Router();

// Backward compatible json-server style get with query params
router.get('/', async (req, res) => {
    try {
        console.log('Got request to /restaurants with params:', req.query);
        
        // Check for query params like ?slug=...
        if (req.query.slug) {
            const restaurant = await Restaurant.findOne({ slug: req.query.slug }, { _id: 0, __v: 0 });
            if (restaurant) {
                return res.json([restaurant]);
            } else {
                return res.json([]);
            }
        }
        
        const restaurants = await Restaurant.find({}, { _id: 0, __v: 0 });
        
        // Always send plain array like json-server for backward compatibility
        res.json(restaurants);
    } catch (error) {
        console.error('Error getting restaurants:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء جلب المطاعم'
        });
    }
});

// Get restaurant by slug (new API)
router.get('/slug/:slug', async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ slug: req.params.slug }, { _id: 0, __v: 0 });
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }
    res.json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    console.error('Error getting restaurant:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء جلب المطعم'
    });
  }
});

// Get restaurant by ID
router.get('/:id', async (req, res) => {
    try {
        const restaurant = await Restaurant.findOne({ id: req.params.id }, { _id: 0, __v: 0 });
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: 'المطعم غير موجود'
            });
        }
        // Always return restaurant object directly (json-server style)
        res.json(restaurant);
    } catch (error) {
        console.error('Error getting restaurant:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء جلب المطعم'
        });
    }
});

// Create new restaurant
router.post('/', async (req, res) => {
    try {
        const newRestaurant = new Restaurant({
            id: Date.now().toString(),
            ...req.body,
            active: true,
            createdAt: new Date().toISOString()
        });
        await newRestaurant.save();
        
        const resData = newRestaurant.toObject();
        delete resData._id;
        delete resData.__v;
        
        // Return the restaurant directly (json-server style)
        res.json(resData);
    } catch (error) {
        console.error('Error creating restaurant:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء إنشاء المطعم'
        });
    }
});

// Update restaurant
router.put('/:id', async (req, res) => {
    try {
        const restaurant = await Restaurant.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true, select: '-_id -__v' }
        );
        
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: 'المطعم غير موجود'
            });
        }
        // Return restaurant directly (json-server style)
        res.json(restaurant);
    } catch (error) {
        console.error('Error updating restaurant:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء تحديث المطعم'
        });
    }
});

// Delete restaurant
router.delete('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findOneAndDelete({ id: req.params.id });
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }
    res.json({
      success: true,
      message: 'تم حذف المطعم بنجاح'
    });
  } catch (error) {
    console.error('Error deleting restaurant:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ أثناء حذف المطعم'
    });
  }
});

module.exports = router;
