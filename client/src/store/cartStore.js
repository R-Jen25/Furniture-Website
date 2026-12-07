import { create } from 'zustand';
import api from '@/config/api';

const useCartStore = create((set) => ({
  cart: null,
  isLoading: false,
  error: null,

  fetchCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/cart');
      set({
        cart: response.data.cart,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        cart: { items: [], totalItems: 0, totalAmount: 0 },
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch cart',
      });
    }
  },

  addItem: async ({ productId, quantity = 1 }) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/cart', { productId, quantity });
      set({
        cart: response.data.cart,
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to add to cart',
      });
      throw error;
    }
  },

  addToCart: async (productId, quantity = 1, color = 'default') => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/cart', { productId, quantity, color });
      set({
        cart: response.data.cart,
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to add to cart',
      });
      throw error;
    }
  },

  updateCartItem: async (itemId, quantity) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/cart/${itemId}`, { quantity });
      set({
        cart: response.data.cart,
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to update cart',
      });
      throw error;
    }
  },

  removeFromCart: async (itemId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.delete(`/cart/${itemId}`);
      set({
        cart: response.data.cart,
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to remove from cart',
      });
      throw error;
    }
  },

  clearCart: async () => {
    set({ isLoading: true, error: null });
    try {
      await api.delete('/cart');
      set({
        cart: { items: [], totalItems: 0, totalAmount: 0 },
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to clear cart',
      });
      throw error;
    }
  },

  resetCart: () => set({ cart: { items: [], totalItems: 0, subtotal: 0 }, error: null }),

  clearError: () => set({ error: null }),
}));

export default useCartStore;