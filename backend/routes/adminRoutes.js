const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getCustomers,
  getAllOrders,
  updateOrderStatus,
  getPrescriptions,
  verifyPrescription,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.use(protect);
router.use(admin); // Lock all route items under admin access

router.get('/dashboard', getDashboardStats);
router.get('/customers', getCustomers);
router.route('/orders')
  .get(getAllOrders);
router.put('/orders/:id', updateOrderStatus);
router.route('/prescriptions')
  .get(getPrescriptions);
router.put('/prescriptions/:id', verifyPrescription);

module.exports = router;
