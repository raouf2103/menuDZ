const express = require('express');
const upload = require('../config/multer');
const router = express.Router();

// Upload single image
router.post('/image', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'لم يتم تحميل أي صورة'
            });
        }

        res.json({
            success: true,
            message: 'تم تحميل الصورة بنجاح',
            data: {
                filename: req.file.filename,
                path: `/uploads/${req.file.filename}`,
                size: req.file.size
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء تحميل الصورة'
        });
    }
});

// Upload multiple images
router.post('/images', upload.array('images', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'لم يتم تحميل أي صور'
            });
        }

        const files = req.files.map(file => ({
            filename: file.filename,
            path: `/uploads/${file.filename}`,
            size: file.size
        }));

        res.json({
            success: true,
            message: 'تم تحميل الصور بنجاح',
            data: { files: files }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ أثناء تحميل الصور'
        });
    }
});

module.exports = router;
