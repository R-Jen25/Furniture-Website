import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Heart,
  ShoppingBag,
  LogOut,
  Edit,
  Save,
  ArrowLeft,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import useOrderStore from '@/store/orderStore';
import useWishlistStore from '@/store/wishlistStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const Profile = () => {
  const { user, logout, updateProfile, isLoading: profileLoading, error: profileError } = useAuthStore();
  const { orders, fetchOrders, isLoading: ordersLoading } = useOrderStore();
  const { wishlist, fetchWishlist, removeFromWishlist, isLoading: wishlistLoading } = useWishlistStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    fetchOrders();
    fetchWishlist();
  }, [fetchOrders, fetchWishlist]);

  if (ordersLoading || wishlistLoading) {
    return <LoadingSpinner />;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setFormData({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
      });
    }
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    try {
      await updateProfile({ name: formData.name, phone: formData.phone });
      setIsEditing(false);
      toast.success('Your profile has been updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update your profile');
    }
  };

  const tabs = [
    { id: 'orders', name: 'Orders', icon: ShoppingBag },
    { id: 'wishlist', name: 'Wishlist', icon: Heart },
    { id: 'details', name: 'Profile', icon: User },
  ];

  const ordersList = orders || [];
  const wishlistItems = wishlist || [];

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
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow"
            >
              <ArrowLeft className="w-5 h-5 text-walnut-600" />
            </Link>
            <h1 className="text-3xl font-bold text-walnut-700">My Account</h1>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-lg shadow-sm p-6 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-walnut-50 text-walnut-700 font-medium'
                      : 'text-walnut-600 hover:bg-walnut-50'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              ))}

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors mt-2"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-3"
          >
            {activeTab === 'orders' && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold text-walnut-700 mb-4">
                  My Orders
                </h2>

                {ordersList.length > 0 ? (
                  <div className="space-y-4">
                    {ordersList.map((order) => (
                      <div
                        key={order._id}
                        className="border border-walnut-200 rounded-lg p-4"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-walnut-700">
                              Order #{order.orderNumber}
                            </p>
                            <p className="text-sm text-walnut-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Link
                            to={`/orders/${order._id}`}
                            className="text-walnut-600 hover:text-walnut-700 text-sm"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-walnut-600">No orders yet</p>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold text-walnut-700 mb-4">
                  My Wishlist
                </h2>

                {wishlistItems.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlistItems.map((item, index) => {
                      const product = item.product;
                      return (
                        <motion.div
                          key={product?._id || index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                          className="border border-walnut-200 rounded-lg p-4"
                        >
                          <div className="flex items-center gap-3">
                            {product?.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-16 h-16 object-cover rounded"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-walnut-100 rounded" />
                            )}
                            <div className="flex-1">
                              <p className="font-medium text-walnut-700 text-sm">
                                {product?.name}
                              </p>
                              <p className="text-walnut-600">
                                {formatCurrency(product?.price)}
                              </p>
                            </div>
                            <button
                              onClick={() => removeFromWishlist(product?._id)}
                              className="p-2 text-walnut-500 hover:text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-walnut-600">Your wishlist is empty</p>
                )}
              </div>
            )}

            {activeTab === 'details' && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-walnut-700">
                    Personal Details
                  </h2>
                  <Button
                    variant="outline"
                    onClick={handleEditToggle}
                  >
                    {isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                  </Button>
                </div>

                {profileError && (
                  <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {profileError}
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-walnut-600 mb-2">
                      Full Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-walnut-300 rounded-lg"
                      />
                    ) : (
                      <p className="text-walnut-700">{user?.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-walnut-600 mb-2">
                      Email
                    </label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full rounded-lg border border-walnut-200 bg-stone-50 px-3 py-2 text-stone-500"
                      />
                    ) : (
                      <p className="text-walnut-700">{user?.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-walnut-600 mb-2">
                      Phone
                    </label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-walnut-300 rounded-lg"
                      />
                    ) : (
                      <p className="text-walnut-700">{user?.phone || 'Not set'}</p>
                    )}
                  </div>

                </div>

                {isEditing && (
                  <div className="mt-6">
                    <Button onClick={handleSave} loading={profileLoading}>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;