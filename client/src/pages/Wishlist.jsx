import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  ArrowLeft,
  ShoppingBag,
  Heart,
} from 'lucide-react';
import useWishlistStore from '@/store/wishlistStore';
import useCartStore from '@/store/cartStore';
import useAuthStore from '@/store/authStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const Wishlist = () => {
  const { wishlist, fetchWishlist, removeFromWishlist, isLoading } = useWishlistStore();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const items = Array.isArray(wishlist) ? wishlist : [];

  const handleAddToCart = (item) => {
    // item structure: { product: { _id, name, price, images }, ... }
    addItem({
      productId: item.product?._id || item.productId,
      name: item.product?.name || item.name,
      price: item.product?.price || item.price,
      quantity: 1,
      image: item.product?.images?.[0] || item.image,
    });
    removeFromWishlist(item.product?._id || item.productId);
  };

  const handleMoveAllToCart = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/wishlist' } });
    } else {
      items.forEach(item => {
        const product = item.product;
        addItem({
          productId: product?._id || item.productId,
          name: product?.name || item.name,
          price: product?.price || item.price,
          quantity: 1,
          image: product?.images?.[0] || item.image,
        });
        if (product?._id) {
          removeFromWishlist(product._id);
        } else if (item.productId) {
          removeFromWishlist(item.productId);
        }
      });
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-sm p-12"
          >
            <Heart className="w-24 h-24 text-walnut-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-walnut-700 mb-4">
              Your Wishlist is Empty
            </h2>
            <p className="text-walnut-600 mb-8">
              Save your favorite items here for later
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-walnut-600 hover:bg-walnut-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Browse Products
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-walnut-700">Your Wishlist</h1>
            <p className="text-walnut-600 mt-1">
              {items.length || 0} saved items
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center text-walnut-600 hover:text-walnut-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Shop
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-lg shadow-sm"
        >
          <div className="divide-y divide-walnut-100">
            <AnimatePresence>
              {items.map((item, index) => {
                const product = item.product;
                return (
                  <motion.div
                    key={product?._id || product?.productId || index}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-4 p-4"
                  >
                    <div className="flex-shrink-0">
                      {product?.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-walnut-100 rounded-lg flex items-center justify-center">
                          <ShoppingBag className="w-6 h-6 text-walnut-400" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <Link to={`/products/${product?.slug || product?._id || ''}`}>
                        <h3 className="font-medium text-walnut-700 hover:text-walnut-600 transition-colors">
                          {product?.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-walnut-500">
                        {formatCurrency(product?.price)}
                      </p>
                    </div>

                    <Button
                      onClick={() => handleAddToCart(item)}
                      className="whitespace-nowrap"
                    >
                      <ShoppingBag className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>

                    <button
                      onClick={() => removeFromWishlist(product?._id)}
                      className="p-2 text-walnut-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {items.length > 1 && (
            <div className="p-4 border-t border-walnut-200">
              <Button
                variant="outline"
                onClick={handleMoveAllToCart}
                className="w-full"
              >
                Move All to Cart
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Wishlist;