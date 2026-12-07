import { create } from 'zustand';
import api from '@/config/api';

const useUserStore = create((set, get) => ({
  users: [],
  isLoading: false,
  error: null,

  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/admin/users');
      set({
        users: response.data.users || [],
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        users: [],
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch users',
      });
    }
  },

  updateUserRole: async (userId, role) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/admin/users/${userId}/role`, { role });
      const updatedUsers = get().users.map(user =>
        user._id === userId ? { ...user, role } : user
      );
      set({ users: updatedUsers, isLoading: false, error: null });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to update user role',
      });
      throw error;
    }
  },

  deleteUser: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.delete(`/admin/users/${userId}`);
      const updatedUsers = get().users.filter(user => user._id !== userId);
      set({ users: updatedUsers, isLoading: false, error: null });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to delete user',
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useUserStore;