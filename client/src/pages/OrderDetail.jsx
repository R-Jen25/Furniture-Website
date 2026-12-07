import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  Truck,
  Shield,
  AlertCircle,
  MapPin,
  CreditCard,
} from 'lucide-react';
import useOrderStore from '@/store/orderStore';
import useAuthStore from '@/store/authStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const OrderDetail = () => {
  const { orderId } = useParams();
  const { order, fetchOrder, isLoading, error } = useOrderStore();
  const { user } = useAuthStore();
  const estimatedDelivery = order?.createdAt
    ? new Date(new Date(order.createdAt).getTime() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()
    : 'pending';

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId);
    }
  }, [orderId, fetchOrder]);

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

  if (!order) {
    return (
      <div role="alert" className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-walnut-900">Order unavailable</h1>
        <p className="mt-3 text-stone-600">{error || 'We could not load this order.'}</p>
        <Link to="/orders" className="mt-7 inline-flex rounded-full bg-walnut-900 px-6 py-3 text-sm font-semibold text-white">
          Back to orders
        </Link>
      </div>
    );
  }

  const orderData = order;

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
            <h1 className="text-3xl font-bold text-walnut-700">Order Details</h1>
            <p className="text-walnut-600 mt-1">
              Order #{orderData.orderNumber || orderData._id?.slice(-6)}
            </p>
          </div>
          <Link
            to="/orders"
            className="flex items-center text-walnut-600 hover:text-walnut-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Orders
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Info */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h2 className="text-xl font-bold text-walnut-700 mb-4">
                Order Status
              </h2>

              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(
                    orderData.status || 'pending'
                  )}`}
                >
                  {getStatusIcon(orderData.status || 'pending')}
                  <span>
                    {(orderData.status || 'pending').charAt(0).toUpperCase() + (orderData.status || 'pending').slice(1)}
                  </span>
                </span>
              </div>

              <div className="flex items-center text-sm text-walnut-600">
                <Clock className="w-4 h-4 mr-1" />
                <span>
                  {orderData.status === 'shipped'
                    ? `Estimated delivery: ${estimatedDelivery}`
                    : 'Updated just now'}
                </span>
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-medium text-walnut-700 mb-2">Tracking</h3>
                {orderData.status === 'shipped' ? (
                  <div className="text-sm text-walnut-600">
                    Carrier: Shipment Details Available Soon
                  </div>
                ) : (
                  <p className="text-sm text-walnut-500">
                    Tracking will be available once order is shipped
                  </p>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h2 className="text-xl font-bold text-walnut-700 mb-4">
                Shipping Address
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-walnut-600 mt-0.5" />
                <div>
                  <p className="font-medium text-walnut-700">{user?.name || 'Guest User'}</p>
                  <p className="text-walnut-600">{orderData.shippingAddress?.line1}</p>
                  <p className="text-walnut-600">
                    {orderData.shippingAddress?.city}, {orderData.shippingAddress?.state} {orderData.shippingAddress?.zip}
                  </p>
                  <p className="text-walnut-600">{orderData.shippingAddress?.country}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h2 className="text-xl font-bold text-walnut-700 mb-4">
                Payment Information
              </h2>

              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="w-5 h-5 text-walnut-600" />
                <span className="font-medium text-walnut-700">
                  {orderData.paymentMethod === 'cod' ? 'Cash on Delivery' : orderData.paymentMethod}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-walnut-600" />
                <span className="text-sm text-walnut-600">Secure payment processing</span>
              </div>
            </motion.div>
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-sm p-6"
          >
            <h2 className="text-xl font-bold text-walnut-700 mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-walnut-600">Subtotal</span>
                <span className="font-medium">{formatCurrency(orderData.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-walnut-600">Delivery</span>
                <span className="font-medium">{formatCurrency(orderData.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-walnut-600">VAT (13%)</span>
                <span className="font-medium">{formatCurrency(orderData.tax)}</span>
              </div>

              {orderData.discount && (
                <div className="flex justify-between text-green-600">
                  <span>Discount Applied</span>
                  <span className="font-medium">
                    -{formatCurrency(orderData.discount)}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-walnut-200 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Order total</span>
                <span className="text-walnut-700">
                  {formatCurrency(orderData.total)}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-walnut-100">
              <h3 className="text-sm font-medium text-walnut-700 mb-3">Items</h3>

              <div className="space-y-3">
                {orderData.items?.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="flex items-center gap-4 p-3 bg-walnut-50 rounded-lg"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-walnut-200 rounded-lg flex items-center justify-center">
                        <Shield className="w-6 h-6 text-walnut-400" />
                      </div>
                    )}

                    <div className="flex-1">
                      <p className="font-medium text-walnut-700">{item.name}</p>
                      <p className="text-sm text-walnut-500">
                        Quantity: {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>

                    <p className="font-medium text-walnut-700">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;