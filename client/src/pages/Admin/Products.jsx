import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Search,
  Trash2,
  Plus,
  Star,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useProductStore from '@/store/productStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const AdminProducts = () => {
  const { products, fetchProducts, createProduct, deleteProduct, isLoading, error } = useProductStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Sofas',
    description: '',
    price: '',
    oldPrice: '',
    stock: '',
    material: '',
    imageFiles: [],
  });

  useEffect(() => {
    fetchProducts({ limit: 50 });
  }, [fetchProducts]);

  const handleDelete = async (productId) => {
    try {
      await deleteProduct(productId);
      setShowDeleteModal(null);
      toast.success('Product removed from the storefront');
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Could not delete the product');
    }
  };

  const handleCreateProduct = async (event) => {
    event.preventDefault();
    try {
      await createProduct({
        name: productForm.name.trim(),
        category: productForm.category,
        description: productForm.description.trim(),
        price: Number(productForm.price),
        oldPrice: productForm.oldPrice ? Number(productForm.oldPrice) : undefined,
        stock: Number(productForm.stock),
        material: productForm.material.trim(),
        imageFiles: productForm.imageFiles,
      });
      setProductForm({
        name: '',
        category: 'Sofas',
        description: '',
        price: '',
        oldPrice: '',
        stock: '',
        material: '',
        imageFiles: [],
      });
      setShowCreateForm(false);
      toast.success('Product added to the storefront');
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || error || 'Could not create the product');
    }
  };

  const handleImageSelection = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';

    if (files.length > 10) {
      toast.error('Choose no more than 10 product photos');
      return;
    }

    const invalidFile = files.find(
      (file) => !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024
    );
    if (invalidFile) {
      toast.error('Each photo must be an image no larger than 5 MB');
      return;
    }

    setProductForm((current) => ({ ...current, imageFiles: files }));
  };

  const productList = (products || []).filter((product) =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-cream-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-walnut-700">Products Management</h1>
            <p className="text-walnut-600 mt-1">
              {productList.length} products total
            </p>
          </div>
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add New Product
          </Button>
        </motion.div>

        {error && (
          <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {showCreateForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
            <form
              onSubmit={handleCreateProduct}
              className="max-h-[90vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Inventory</p>
                  <h2 className="mt-1 text-2xl font-semibold text-walnut-800">Add a new piece</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-full p-2 text-walnut-500 hover:bg-cream-100"
                  aria-label="Close product form"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium text-walnut-700">
                  Product name
                  <input
                    required
                    minLength={3}
                    value={productForm.name}
                    onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
                    className="form-control"
                  />
                </label>
                <label className="space-y-1 text-sm font-medium text-walnut-700">
                  Category
                  <select
                    value={productForm.category}
                    onChange={(event) => setProductForm({ ...productForm, category: event.target.value })}
                    className="form-control"
                  >
                    {['Sofas', 'Beds', 'Dining', 'Chairs', 'Storage', 'Decor'].map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm font-medium text-walnut-700">
                  Price (NPR)
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.price}
                    onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                    className="form-control"
                  />
                </label>
                <label className="space-y-1 text-sm font-medium text-walnut-700">
                  Previous price (NPR, optional)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.oldPrice}
                    onChange={(event) => setProductForm({ ...productForm, oldPrice: event.target.value })}
                    className="form-control"
                  />
                </label>
                <label className="space-y-1 text-sm font-medium text-walnut-700">
                  Stock quantity
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={productForm.stock}
                    onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })}
                    className="form-control"
                  />
                </label>
                <label className="space-y-1 text-sm font-medium text-walnut-700">
                  Material
                  <input
                    value={productForm.material}
                    onChange={(event) => setProductForm({ ...productForm, material: event.target.value })}
                    className="form-control"
                    placeholder="Solid oak, linen..."
                  />
                </label>
              </div>

              <label className="block space-y-1 text-sm font-medium text-walnut-700">
                Description
                <textarea
                  required
                  minLength={50}
                  rows={4}
                  value={productForm.description}
                  onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
                  className="form-control resize-y"
                />
              </label>
              <label className="block space-y-1 text-sm font-medium text-walnut-700">
                Product photos (up to 10, 5 MB each)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  required
                  onChange={handleImageSelection}
                  className="form-control"
                />
              </label>
              {productForm.imageFiles.length > 0 && (
                <ul className="space-y-1 text-sm text-stone-600">
                  {productForm.imageFiles.map((file) => (
                    <li key={`${file.name}-${file.lastModified}`}>
                      {file.name} ({(file.size / (1024 * 1024)).toFixed(1)} MB)
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex justify-end gap-3 border-t border-cream-200 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={isLoading}>
                  Save product
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm p-6 mb-8"
        >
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
        </motion.div>

        {/* Products Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {productList.slice(0, 12).map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-lg shadow-sm overflow-hidden"
              >
                <div className="relative">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-walnut-100 flex items-center justify-center">
                      <ShoppingBag className="w-12 h-12 text-walnut-300" />
                    </div>
                  )}
                  <button
                    onClick={() => setShowDeleteModal(product._id)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-walnut-700">{product.name}</h3>
                    <span className="text-lg font-bold text-walnut-700">
                      {formatCurrency(product.price)}
                    </span>
                  </div>

                  <p className="text-sm text-walnut-500 mb-2">
                    {product.category}
                  </p>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <StarRating rating={product.rating} />
                      <span className="text-sm text-walnut-500 ml-2">
                        {product.rating}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        product.stock > 0
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Delete Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-md"
            >
              <h3 className="text-xl font-bold text-walnut-700 mb-4">
                Remove Product
              </h3>
              <p className="text-walnut-600 mb-6">
                This hides the product from the storefront while preserving existing order records.
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDelete(showDeleteModal)}
                  loading={isLoading}
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

function StarRating({ rating }) {
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${
            star <= Math.floor(rating)
              ? 'fill-yellow-400 text-yellow-400'
              : 'text-walnut-300'
          }`}
        />
      ))}
    </div>
  );
}

export default AdminProducts;