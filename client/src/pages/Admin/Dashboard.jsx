import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  Package,
  DollarSign,
  Users,
} from 'lucide-react';
import useOrderStore from '@/store/orderStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import api from '@/config/api';
import { formatCurrency } from '@/utils/currency';

const Dashboard = () => {
  const { orders, fetchAdminOrders, isLoading: ordersLoading } = useOrderStore();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    fetchAdminOrders();
    api.get('/admin/stats')
      .then((response) => setStats(response.data.stats))
      .catch((error) => {
        setStatsError(error.response?.data?.message || 'Could not load dashboard statistics');
      })
      .finally(() => setStatsLoading(false));
  }, []);

  const ordersList = orders || [];
  const isLoading = ordersLoading || statsLoading;

  const statCards = [
    {
      title: 'Total Orders',
      value: stats?.ordersCount ?? '—',
      icon: ShoppingBag,
      color: 'text-walnut-600',
      bgColor: 'bg-walnut-100',
    },
    {
      title: 'Total Revenue',
      value: stats ? formatCurrency(stats.totalRevenue) : '—',
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Total Products',
      value: stats?.productsCount ?? '—',
      icon: Package,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Customers',
      value: stats?.usersCount ?? '—',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const recentOrders = ordersList.slice(0, 5) || [];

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
            <h1 className="text-3xl font-bold text-walnut-700">Admin Dashboard</h1>
            <p className="text-walnut-600 mt-1">Welcome back! Here's what's happening</p>
          </div>
        </motion.div>

        {statsError && (
          <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {statsError}
          </p>
        )}

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-walnut-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-walnut-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Link to="/admin/products">
            <Button variant="outline" className="w-full justify-between">
              <span>Manage Products</span>
              <Package className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/admin/orders">
            <Button variant="outline" className="w-full justify-between">
              <span>Manage Orders</span>
              <ShoppingBag className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="outline" className="w-full justify-between">
              <span>Manage Users</span>
              <Users className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>

        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm"
        >
          <div className="px-6 py-4 border-b border-walnut-100">
            <h2 className="text-xl font-bold text-walnut-700">Recent Orders</h2>
          </div>

          <div className="divide-y divide-walnut-100">
            {recentOrders.length ? (
              recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="px-6 py-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-walnut-700">
                      Order #{order.orderNumber}
                    </p>
                    <p className="text-sm text-walnut-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        order.status || 'pending'
                      )}`}
                    >
                      {(order.status || 'pending').charAt(0).toUpperCase() + (order.status || 'pending').slice(1)}
                    </span>
                    <span className="font-medium text-walnut-700">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-8 text-center">
                <p className="text-walnut-600">No orders yet</p>
              </div>
            )}
          </div>

          <div className="px-6 py-4">
            <Link to="/admin/orders">
              <Button variant="outline" className="w-fit">
                View All Orders
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;