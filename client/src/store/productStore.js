import { create } from 'zustand';
import api from '@/config/api';

const useProductStore = create((set, get) => ({
  products: [],
  product: null,
  relatedProducts: [],
  categories: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    pages: 1,
    limit: 12,
    total: 0,
  },

  fetchProducts: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const sortAliases = {
        '-rating': 'rating',
        price: 'price_asc',
        '-price': 'price_desc',
        name: 'name_asc',
      };
      const sort = sortAliases[params.sort] || params.sort;
      const queryParams = new URLSearchParams({
        page: params.page || 1,
        limit: params.limit || 12,
        ...(params.search && { search: params.search }),
        ...(params.category && { category: params.category }),
        ...(sort && { sort }),
        ...(params.minPrice !== undefined && { minPrice: params.minPrice }),
        ...(params.maxPrice !== undefined && { maxPrice: params.maxPrice }),
      }).toString();

      const response = await api.get(`/products?${queryParams}`);
      set({
        products: response.data.products || [],
        categories: response.data.categories || [],
        pagination: {
          page: response.data.page || 1,
          pages: response.data.pages || 1,
          limit: response.data.limit || 12,
          total: response.data.total || 0,
        },
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        products: [],
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch products',
      });
    }
  },

  fetchProduct: async (slug) => {
    set({ isLoading: true, error: null, relatedProducts: [] });
    try {
      const response = await api.get(`/products/${slug}`);
      set({
        product: response.data.product,
        isLoading: false,
        error: null,
      });
      return response.data.product;
    } catch (error) {
      set({
        product: null,
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch product',
      });
      throw error;
    }
  },

  fetchFeaturedProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/products/featured');
      set({ products: response.data.products || [], isLoading: false, error: null });
    } catch (error) {
      set({
        products: [],
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch featured products',
      });
    }
  },

  fetchRelatedProducts: async (productId) => {
    try {
      const response = await api.get(`/products/${productId}/related`);
      set({ relatedProducts: response.data.products || [] });
      return response.data.products || [];
    } catch (error) {
      set({
        relatedProducts: [],
        error: error.response?.data?.message || 'Failed to fetch related products',
      });
      throw error;
    }
  },

  deleteProduct: async (productId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.delete(`/products/${productId}`);
      const updatedProducts = get().products.filter(p => p._id !== productId);
      set({
        products: updatedProducts,
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to delete product',
      });
      throw error;
    }
  },

  createProduct: async (productData) => {
    set({ isLoading: true, error: null });
    try {
      const { imageFiles = [], ...productFields } = productData;
      let response;

      if (imageFiles.length > 0) {
        const formData = new FormData();
        Object.entries(productFields).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        });
        imageFiles.forEach((file) => formData.append('images', file));
        response = await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        response = await api.post('/products', productFields);
      }

      set((state) => ({
        products: [response.data.product, ...state.products],
        isLoading: false,
        error: null,
      }));
      return response.data.product;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to create product',
      });
      throw error;
    }
  },

  updateProduct: async (productId, updates) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/products/${productId}`, updates);
      set((state) => ({
        products: state.products.map((product) =>
          product._id === productId ? response.data.product : product
        ),
        product: state.product?._id === productId ? response.data.product : state.product,
        isLoading: false,
        error: null,
      }));
      return response.data.product;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to update product',
      });
      throw error;
    }
  },

  clearProducts: () => set({ products: [], product: null, relatedProducts: [] }),

  clearError: () => set({ error: null }),
}));

export default useProductStore;