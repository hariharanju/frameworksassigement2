const Order = require('../models/Order');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const Prescription = require('../models/Prescription');

// @desc    Get dashboard metrics & stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    // 1. Total Revenue (sum of Paid orders)
    const revenueData = await Order.aggregate([
      { $match: { 'paymentDetails.status': 'Paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // 2. Counts
    const totalMedicines = await Medicine.countDocuments();
    const totalCustomers = await User.countDocuments({ isAdmin: false });
    const totalOrders = await Order.countDocuments();
    
    // 3. Low stock medicines (stock <= 10)
    const lowStockMedicines = await Medicine.find({ stock: { $lte: 10 } }).select('name stock brand');

    // 4. Pending prescription verifications
    const pendingPrescriptionsCount = await Order.countDocuments({
      orderStatus: 'Prescription Verification',
    });

    // 5. Recent Orders (last 5)
    const recentOrders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalRevenue,
      totalMedicines,
      totalCustomers,
      totalOrders,
      pendingPrescriptionsCount,
      lowStock: lowStockMedicines,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get list of all customers (non-admins)
// @route   GET /api/admin/customers
// @access  Private/Admin
const getCustomers = async (req, res) => {
  try {
    const customers = await User.find({ isAdmin: false }).select('-password');
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.orderStatus = orderStatus;
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all uploaded prescriptions
// @route   GET /api/admin/prescriptions
// @access  Private/Admin
const getPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .populate('userId', 'name email')
      .populate('associatedOrderId', 'totalPrice orderStatus')
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify and update prescription status
// @route   PUT /api/admin/prescriptions/:id
// @access  Private/Admin
const verifyPrescription = async (req, res) => {
  const { status } = req.body; // 'Approved' or 'Rejected'

  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    prescription.status = status;
    await prescription.save();

    // If approved/rejected, update the linked order status
    if (prescription.associatedOrderId) {
      const order = await Order.findById(prescription.associatedOrderId);
      if (order) {
        if (status === 'Approved') {
          order.orderStatus = 'Processing'; // Advance from 'Prescription Verification'
        } else if (status === 'Rejected') {
          order.orderStatus = 'Cancelled'; // Cancel order if prescription rejected
        }
        await order.save();
      }
    }

    res.json({ message: `Prescription has been ${status.toLowerCase()}`, prescription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getCustomers,
  getAllOrders,
  updateOrderStatus,
  getPrescriptions,
  verifyPrescription,
};
