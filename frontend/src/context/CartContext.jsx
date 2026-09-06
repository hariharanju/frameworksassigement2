import React, { createContext, useState, useEffect, useContext } from 'react';
import { cart as cartApi } from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch cart from API whenever user logins
  const fetchCart = async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await cartApi.get();
      setCartItems(data.items || []);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (medicineId, quantity = 1) => {
    if (!user) {
      // Mock cart action for guests or throw redirection requirement
      throw new Error('Please login to add items to your cart.');
    }
    try {
      const data = await cartApi.add(medicineId, quantity);
      setCartItems(data.items || []);
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const updateCartQty = async (medicineId, quantity) => {
    try {
      const data = await cartApi.update(medicineId, quantity);
      setCartItems(data.items || []);
    } catch (error) {
      console.error('Error updating cart quantity:', error);
      throw error;
    }
  };

  const removeFromCart = async (medicineId) => {
    try {
      const data = await cartApi.remove(medicineId);
      setCartItems(data.items || []);
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await cartApi.clear();
      setCartItems([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  // Derived states
  const cartItemsCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  
  const cartTotalPrice = cartItems.reduce((total, item) => {
    if (item.medicineId) {
      const price = item.medicineId.discountPrice !== undefined 
        ? item.medicineId.discountPrice 
        : item.medicineId.price;
      return total + price * item.quantity;
    }
    return total;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        fetchCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartItemsCount,
        cartTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
