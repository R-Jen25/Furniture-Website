import { create } from 'zustand';
import api from '@/config/api';

const useWishlistStore = create((set) => ({
  wishlist: [],
  isLoading: false,
  error: null,

  fetchWishlist: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/wishlist');
      set({
        wishlist: response.data.items || [],
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        wishlist: [],
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch wishlist',
      });
    }
  },

  addToWishlist: async (productId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post(`/wishlist/${productId}`);
      set({
        wishlist: response.data.items || [],
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to add to wishlist',
      });
      throw error;
    }
  },

  removeFromWishlist: async (productId) => {
    set({ isLoading: true, error: null });
    try {
      // Extract actual productId if passed a product object
      const actualProductId = productId && typeof productId === 'object'
        ? productId._id || productId.productId
        : productId;
      const response = await api.delete(`/wishlist/${actualProductId}`);
      set({
        wishlist: response.data.items || [],
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to remove from wishlist',
      });
      throw error;
    }
  },

  clearWishlist: async () => {
    set({ isLoading: true, error: null });
    try {
      await api.delete('/wishlist');
      set({
        wishlist: [],
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to clear wishlist',
      });
    }
  },

  resetWishlist: () => set({ wishlist: [], error: null }),

  checkWishlistItem: async (productId) => {
    const response = await api.get(`/wishlist/${productId}/check`);
    return response.data.inWishlist;
  },

  clearError: () => set({ error: null }),
}));

export default useWishlistStore;