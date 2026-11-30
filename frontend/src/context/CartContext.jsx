import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  useEffect(() => {
    if (user) {
      fetchCart(user.id);
    } else {
      setCart([]);
      setCartCount(0);
      setCartTotal(0);
    }
  }, [user]);

  useEffect(() => {
    let count = 0;
    let total = 0;
    cart.forEach((item) => {
      count += item.cantidad;
      total += item.cantidad * item.precio; // Assuming item has precio from product
    });
    setCartCount(count);
    setCartTotal(total);
  }, [cart]);

  const fetchCart = async (userId) => {
    try {
      const response = await api.get(`/cart/${userId}`);
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const addToCart = async (producto_id, cantidad) => {
    if (!user) {
      console.warn('User must be logged in to add to cart');
      return;
    }
    try {
      await api.post('/cart', { usuario_id: user.id, producto_id, cantidad });
      fetchCart(user.id);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const updateQuantity = async (itemId, cantidad) => {
    if (!user) return;
    if (cantidad < 1) return;
    try {
      await api.put(`/cart/${itemId}`, { cantidad });
      fetchCart(user.id);
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeFromCart = async (itemId) => {
    if (!user) return;
    try {
      await api.delete(`/cart/${itemId}`);
      fetchCart(user.id);
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const clearCart = async (userId) => {
    try {
      await api.delete(`/cart/clear/${userId}`);
      setCart([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  return (
    <CartContext.Provider value={{ cart, cartCount, cartTotal, fetchCart, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
