import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Search,
  Edit,
  Trash2,
  Plus,
  Star,
  Filter,
  ChevronDown,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useOrderStore from '@/store/orderStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const AdminOrders = () => {
  const { orders, fetchAdminOrders, updateOrderStatus, isLoading } = useOrderStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showStatusModal, setShowStatusModal] = useState(null);

  useEffect(() => {
    fetchAdminOrders();
  }, []);

  const statusOptions = [
    { value: 'all', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setShowStatusModal(null);
      toast.success('Order status updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update order status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      delivered: 'bg-green-100 text-green-800',
      shipped: 'bg-purple-100 text-purple-800',
      processing: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      delivered: <Star className="w-4 h-4" />,
      shipped: <ShoppingBag className="w-4 h-4" />,
      processing: <ChevronDown className="w-4 h-4" />,
      pending: <ShoppingBag className="w-4 h-4" />,
      cancelled: <ShoppingBag className="w-4 h-4" />,
    };
    return icons[status] || <ShoppingBag className="w-4 h-4" />;
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  let ordersList = orders || [];

  if (statusFilter !== 'all') {
    ordersList = ordersList.filter(o => o.status === statusFilter);
  }

  if (searchTerm) {
    ordersList = ordersList.filter(o =>
      o.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.total?.toString().includes(searchTerm)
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
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-walnut-700">Orders Management</h1>
            <p className="text-walnut-600 mt-1">
              {ordersList.length} orders found
            </p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Order
          </Button>
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-walnut-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-3 text-walnut-400 w-5 h-5" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500 appearance-none"
              >
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 text-walnut-400 w-5 h-5" />
            </div>
          </div>
        </motion.div>

        {/* Orders List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm"
        >
          <div className="divide-y divide-walnut-100">
            <AnimatePresence>
              {ordersList.map((order, index) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className="font-medium text-walnut-700">
                          Order #{order.orderNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            order.status || 'pending'
                          )}`}
                        >
                          {getStatusIcon(order.status || 'pending')}
                          <span className="ml-1">
                            {(order.status || 'pending').charAt(0).toUpperCase() + (order.status || 'pending').slice(1)}
                          </span>
                        </span>
                      </div>

                      <div className="text-sm text-walnut-500 mb-2">
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        <span className="mx-2">•</span>
                        <span>{formatCurrency(order.total)}</span>
                      </div>

                      <div className="text-sm text-walnut-600">
                        <span>Customer: {order.user?.name || 'Guest'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowStatusModal(order._id)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => console.log('View order', order._id)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {ordersList.length === 0 && (
            <div className="p-6 text-center">
              <p className="text-walnut-600">No orders found</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-lg p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-walnut-700 mb-4">
              Update Order Status
            </h3>
            <div className="space-y-3 mb-6">
              {statusOptions.filter(s => s.value !== 'all').map((status) => (
                <button
                  key={status.value}
                  onClick={() => handleStatusChange(showStatusModal, status.value)}
                  className="w-full text-left px-4 py-2 text-sm rounded-lg border hover:bg-walnut-50"
                >
                  {status.label}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() => setShowStatusModal(null)}
              className="w-full"
            >
              Cancel
            </Button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;