import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  ArrowLeft,
  ShoppingBag,
  Minus,
  Plus,
} from 'lucide-react';
import useCartStore from '@/store/cartStore';
import useAuthStore from '@/store/authStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const Cart = () => {
  const { cart, removeFromCart, updateCartItem, clearCart, isLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const deliveryFee = 150;
  const vat = Number((subtotal * 0.13).toFixed(2));
  const estimatedTotal = subtotal + deliveryFee + vat;
  const totalItemCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const handleQuantityChange = (itemId, quantity) => {
    if (quantity < 1) {
      removeFromCart(itemId);
    } else {
      updateCartItem(itemId, quantity);
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
    } else {
      navigate('/checkout');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-sm p-12"
          >
            <ShoppingBag className="w-24 h-24 text-walnut-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-walnut-700 mb-4">
              Please Log In
            </h2>
            <p className="text-walnut-600 mb-8">
              You need to log in to view your cart
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-walnut-600 hover:bg-walnut-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Log In
            </Link>
          </motion.div>
        </div>
      </div>
    );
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
            <ShoppingBag className="w-24 h-24 text-walnut-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-walnut-700 mb-4">
              Your Cart is Empty
            </h2>
            <p className="text-walnut-600 mb-8">
              Ready to discover your next favorite piece?
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-walnut-600 hover:bg-walnut-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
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
            <h1 className="text-3xl font-bold text-walnut-700">Shopping Cart</h1>
            <p className="text-walnut-600 mt-1">
              {totalItemCount} items in your cart
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center text-walnut-600 hover:text-walnut-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Continue Shopping
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-lg shadow-sm"
            >
              <div className="divide-y divide-walnut-100">
                <AnimatePresence>
                  {items.map((item, index) => {
                    const product = item.product || item;
                    return (
                      <motion.div
                        key={item._id || index}
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex items-center gap-4 p-4"
                      >
                        <div className="flex-shrink-0">
                          {product.images?.[0] ? (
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
                          <h3 className="font-medium text-walnut-700">{product.name}</h3>
                          <p className="text-sm text-walnut-500">
                            {formatCurrency(product.price)} per item
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                            className="p-1"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="px-3 py-1 text-lg font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                            className="p-1"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="text-right">
                          <p className="font-medium text-walnut-700">
                            {formatCurrency(product.price * item.quantity)}
                          </p>
                        </div>

                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="p-2 text-walnut-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Order Summary */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-lg shadow-sm p-6 space-y-4"
            >
              <h2 className="text-xl font-bold text-walnut-700 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-walnut-600">Subtotal</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-walnut-600">Delivery</span>
                  <span className="font-medium">{formatCurrency(deliveryFee)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-walnut-600">VAT (13%)</span>
                  <span className="font-medium">{formatCurrency(vat)}</span>
                </div>

                <div className="border-t border-walnut-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold text-walnut-700">Estimated total</span>
                    <span className="text-2xl font-bold text-walnut-700">
                      {formatCurrency(estimatedTotal)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Flat delivery fee; VAT added at checkout.</p>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                className="w-full"
              >
                Proceed to Checkout
              </Button>

              <button
                onClick={clearCart}
                className="w-full text-sm text-walnut-600 hover:text-walnut-700 underline"
              >
                Clear Cart
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;