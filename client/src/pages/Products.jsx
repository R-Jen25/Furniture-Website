import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { Search, Grid, List, SlidersHorizontal } from 'lucide-react';
import useProductStore from '@/store/productStore';
import ProductCard from '@/components/common/ProductCard';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

const Products = () => {
  const { products, fetchProducts, isLoading, categories, pagination, error } = useProductStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get('category') || '';
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchProducts({ category: categoryFromUrl, sort: sortBy });
  }, [categoryFromUrl, fetchProducts, sortBy]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts({ search: searchTerm, category: categoryFromUrl, sort: sortBy });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSortBy('rating');
    setSearchParams({});
    if (!categoryFromUrl && sortBy === 'rating') {
      fetchProducts({ sort: 'rating' });
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-walnut-700 mb-4">
            Our Products
          </h1>
          <p className="text-lg text-walnut-600 max-w-2xl mx-auto">
            Discover premium furniture crafted for modern living
          </p>
        </motion.div>

        {/* Filters & Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-lg shadow-sm p-6 mb-8"
        >
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-walnut-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
                  />
                </div>
              </div>

              <select
                value={categoryFromUrl}
                onChange={(e) => setSearchParams(e.target.value ? { category: e.target.value } : {})}
                className="px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
              >
                <option value="">All Categories</option>
                {categories?.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
              >
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>

              <Button type="submit" variant="outline" className="whitespace-nowrap">
                Search
              </Button>
            </div>
          </form>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-walnut-100">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-walnut-600" />
              <span className="text-sm text-walnut-600">
                {pagination.total} products found
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'outline'}
                onClick={() => setViewMode('grid')}
                className="p-2"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'outline'}
                onClick={() => setViewMode('list')}
                className="p-2"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Products Grid/List */}
        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-cream-200 bg-white p-12 text-center">
            <h2 className="font-serif text-2xl text-walnut-900">No pieces match those filters.</h2>
            <p className="mt-2 text-sm text-stone-600">Try a different search or clear the selected category.</p>
            <Button variant="outline" onClick={clearFilters} className="mt-6">
              Clear filters
            </Button>
          </div>
        ) : (
          <AnimatePresence>
            <motion.div
              key={viewMode}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`grid ${
                viewMode === 'grid'
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8'
                  : 'grid-cols-1 gap-6'
              }`}
            >
              {(products || []).map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default Products;