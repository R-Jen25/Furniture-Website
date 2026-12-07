import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import useOrderStore from '@/store/orderStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const Orders = () => {
  const { orders, fetchOrders, isLoading, error } = useOrderStore();
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      delivered: <CheckCircle className="w-4 h-4" />,
      shipped: <Truck className="w-4 h-4" />,
      processing: <Clock className="w-4 h-4" />,
      pending: <AlertCircle className="w-4 h-4" />,
      cancelled: <AlertCircle className="w-4 h-4" />,
    };
    return icons[status] || <Clock className="w-4 h-4" />;
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const ordersList = orders || [];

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
            <h1 className="text-3xl font-bold text-walnut-700">My Orders</h1>
            <p className="text-walnut-600 mt-1">
              {ordersList.length} {ordersList.length === 1 ? 'order' : 'orders'} found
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

        {error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            {error}
          </div>
        ) : ordersList.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-sm p-12 text-center"
          >
            <ShoppingBag className="w-24 h-24 text-walnut-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-walnut-700 mb-4">
              No Orders Yet
            </h2>
            <p className="text-walnut-600 mb-8">
              Your orders will appear here once you place them
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-walnut-600 hover:bg-walnut-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Start Shopping
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence>
              {ordersList.map((order, index) => (
                <motion.div
                  key={order._id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-white rounded-lg shadow-sm p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-walnut-700">
                        Order #{order.orderNumber || order._id?.slice(-6)}
                      </h3>
                      <p className="text-sm text-walnut-500">
                        Ordered on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          order.status || 'pending'
                        )}`}
                      >
                        {getStatusIcon(order.status || 'pending')}
                        <span className="ml-1">
                          {(order.status || 'pending').charAt(0).toUpperCase() + (order.status || 'pending').slice(1)}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-walnut-100 pt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-walnut-600 mb-1">Items:</p>
                        <ul className="text-sm text-walnut-600 space-y-1">
                          {order.items?.slice(0, 3).map((item, i) => (
                            <li key={i}>• {item.name} × {item.quantity}</li>
                          ))}
                          {order.items?.length > 3 && (
                            <li>And {order.items.length - 3} more items...</li>
                          )}
                        </ul>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold text-walnut-700">
                          {formatCurrency(order.total)}
                        </p>
                        <Link
                          to={`/orders/${order._id || ''}`}
                          className="text-walnut-600 hover:text-walnut-700 text-sm font-medium"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;