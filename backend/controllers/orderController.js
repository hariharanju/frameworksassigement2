const Order = require('../models/Order');
const Medicine = require('../models/Medicine');
const Cart = require('../models/Cart');
const Prescription = require('../models/Prescription');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
let razorpay;
try {
  if (process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('dummy')) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
} catch (error) {
  console.warn('Razorpay could not be initialized. Using sandbox mock payment mode.');
}

// @desc    Create a new order and generate Razorpay Order ID
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  const { items, shippingAddress, prescriptionUrl } = req.body;

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' });
    }

    // Verify stock and calculate final price
    let totalPrice = 0;
    let prescriptionRequired = false;
    const itemsWithPrices = [];

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicineId);
      if (!medicine) {
        return res.status(404).json({ message: `Medicine not found: ${item.name}` });
      }

      if (medicine.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${medicine.name}` });
      }

      if (medicine.prescriptionRequired) {
        prescriptionRequired = true;
      }

      const itemPrice = medicine.discountPrice || medicine.price;
      totalPrice += itemPrice * item.quantity;

      itemsWithPrices.push({
        medicineId: medicine._id,
        name: medicine.name,
        price: itemPrice,
        quantity: item.quantity,
      });
    }

    if (prescriptionRequired && !prescriptionUrl) {
      return res.status(400).json({
        message: 'A prescription is required for one or more medicines in your cart. Please upload a prescription.',
        prescriptionRequired: true
      });
    }

    // Initialize Order Document
    const order = new Order({
      userId: req.user._id,
      items: itemsWithPrices,
      shippingAddress,
      prescriptionUrl: prescriptionUrl || '',
      orderStatus: prescriptionRequired ? 'Prescription Verification' : 'Processing',
      totalPrice,
    });

    // Create Razorpay Order
    let razorpayOrderDetails = {};
    if (razorpay) {
      const options = {
        amount: Math.round(totalPrice * 100), // amount in paise
        currency: 'INR',
        receipt: `receipt_${order._id}`,
      };

      try {
        const rpOrder = await razorpay.orders.create(options);
        razorpayOrderDetails = {
          razorpayOrderId: rpOrder.id,
          status: 'Pending',
        };
      } catch (err) {
        console.error('Razorpay Error, falling back to mock payment:', err.message);
        razorpayOrderDetails = {
          razorpayOrderId: `mock_order_${Date.now()}`,
          status: 'Pending',
        };
      }
    } else {
      // Mock payment mode
      razorpayOrderDetails = {
        razorpayOrderId: `mock_order_${Date.now()}`,
        status: 'Pending',
      };
    }

    order.paymentDetails = razorpayOrderDetails;
    const createdOrder = await order.save();

    // If prescription uploaded, create Prescription record
    if (prescriptionUrl) {
      await Prescription.create({
        userId: req.user._id,
        imagePath: prescriptionUrl,
        associatedOrderId: createdOrder._id,
        status: 'Pending',
      });
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify payment and update order
// @route   POST /api/orders/verify
// @access  Private
const verifyPayment = async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  try {
    const order = await Order.findOne({ 'paymentDetails.razorpayOrderId': razorpayOrderId });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    let isVerified = false;

    // Check if it's a mock order
    if (razorpayOrderId.startsWith('mock_')) {
      isVerified = true;
    } else if (razorpay) {
      // Real verify signature
      const text = razorpayOrderId + '|' + razorpayPaymentId;
      const generated_signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(text)
        .digest('hex');

      if (generated_signature === razorpaySignature) {
        isVerified = true;
      }
    } else {
      // Fallback fallback
      isVerified = true;
    }

    if (isVerified) {
      // Update payment details
      order.paymentDetails.razorpayPaymentId = razorpayPaymentId || `mock_pay_${Date.now()}`;
      order.paymentDetails.razorpaySignature = razorpaySignature || `mock_sig_${Date.now()}`;
      order.paymentDetails.status = 'Paid';

      // Reduce medicine stocks
      for (const item of order.items) {
        await Medicine.findByIdAndUpdate(item.medicineId, {
          $inc: { stock: -item.quantity },
        });
      }

      await order.save();

      // Clear user cart
      await Cart.findOneAndUpdate({ userId: order.userId }, { items: [] });

      res.json({ message: 'Payment verified and order finalized', order });
    } else {
      order.paymentDetails.status = 'Failed';
      await order.save();
      res.status(400).json({ message: 'Invalid payment signature' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order details
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      // Protect routing: either order belongs to requesting user or admin
      if (order.userId.toString() !== req.user._id.toString() && !req.user.isAdmin) {
        return res.status(403).json({ message: 'Not authorized to view this order' });
      }
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
};
