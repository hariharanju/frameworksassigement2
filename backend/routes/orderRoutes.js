const express = require('express');
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect); // Secure all order routes

router.route('/')
  .post(createOrder);

router.route('/verify')
  .post(verifyPayment);

router.route('/myorders')
  .get(getMyOrders);

router.route('/:id')
  .get(getOrderById);

// Prescription upload endpoint
router.post('/upload', upload.single('prescription'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // If using Cloudinary, the path is in path/url/secure_url depending on library version
    // multer-storage-cloudinary places it in req.file.path or req.file.secure_url
    const fileUrl = req.file.path || `/uploads/${req.file.filename}`;

    res.json({
      message: 'Prescription uploaded successfully',
      url: fileUrl,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
