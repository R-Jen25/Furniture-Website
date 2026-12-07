import { create } from 'zustand';
import api from '@/config/api';

const useOrderStore = create((set) => ({
  orders: [],
  order: null,
  isLoading: false,
  error: null,

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/orders');
      set({
        orders: response.data.orders,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        orders: [],
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch orders',
      });
    }
  },

  fetchOrder: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/orders/${orderId}`);
      set({
        order: response.data.order,
        isLoading: false,
        error: null,
      });
      return response.data.order;
    } catch (error) {
      set({
        order: null,
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch order',
      });
    }
  },

  createOrder: async (orderData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/orders', orderData);
      set({ isLoading: false, error: null });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to create order',
      });
      throw error;
    }
  },

  updateOrderStatus: async (orderId, status) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/admin/orders/${orderId}/status`, { status });
      set((state) => ({
        orders: state.orders.map((order) =>
          order._id === orderId ? response.data.order : order
        ),
        isLoading: false,
        error: null,
      }));
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to update order',
      });
      throw error;
    }
  },

  fetchAdminOrders: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const queryParams = new URLSearchParams({
        ...(params.status && { status: params.status }),
      }).toString();

      const response = await api.get(`/admin/orders?${queryParams}`);
      set({
        orders: response.data.orders,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        orders: [],
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch orders',
      });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useOrderStore;