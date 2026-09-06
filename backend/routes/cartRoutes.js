const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // Secure all cart routes

router.route('/')
  .get(getCart)
  .post(addToCart);

router.route('/:id')
  .put(updateCartItem)
  .delete(removeFromCart);

router.post('/clear', clearCart);

module.exports = router;
