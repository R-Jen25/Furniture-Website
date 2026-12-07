import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Edit,
  Shield,
  UserCheck,
  Filter,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useUserStore from '@/store/userStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const AdminUsers = () => {
  const { users, fetchUsers, updateUserRole, isLoading } = useUserStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showRoleModal, setShowRoleModal] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const roleOptions = [
    { value: 'all', label: 'All Users' },
    { value: 'customer', label: 'Customers' },
    { value: 'admin', label: 'Admins' },
  ];

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      setShowRoleModal(null);
      toast.success('User role updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update user role');
    }
  };

  const getUserRoleColor = (role) => {
    if (role === 'admin') {
      return 'bg-purple-100 text-purple-800';
    }
    return 'bg-blue-100 text-blue-800';
  };

  const usersList = users || [];

  if (isLoading) {
    return <LoadingSpinner />;
  }

  let filteredUsers = usersList;

  if (roleFilter !== 'all') {
    filteredUsers = usersList.filter(u => u.role === roleFilter);
  }

  if (searchTerm) {
    filteredUsers = filteredUsers.filter(u =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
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
            <h1 className="text-3xl font-bold text-walnut-700">Users Management</h1>
            <p className="text-walnut-600 mt-1">
              {filteredUsers.length} users total
            </p>
          </div>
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
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-3 text-walnut-400 w-5 h-5" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500 appearance-none"
              >
                {roleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 text-walnut-400 w-5 h-5" />
            </div>
          </div>
        </motion.div>

        {/* Users List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm"
        >
          <div className="divide-y divide-walnut-100">
            <AnimatePresence>
              {filteredUsers.map((user, index) => (
                <motion.div
                  key={user._id}
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-walnut-100 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-walnut-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-walnut-700">{user.name}</h3>
                          <p className="text-sm text-walnut-500">{user.email}</p>
                        </div>
                      </div>

                      <div className="text-sm text-walnut-500">
                        <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${getUserRoleColor(
                          user.role
                        )}`}
                      >
                        {user.role === 'admin' ? (
                          <>
                            <Shield className="w-3 h-3 inline mr-1" />
                            Admin
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3 h-3 inline mr-1" />
                            Customer
                          </>
                        )}
                      </span>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowRoleModal(user._id)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredUsers.length === 0 && (
            <div className="p-6 text-center">
              <p className="text-walnut-600">No users found</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-lg p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-walnut-700 mb-4">
              Change User Role
            </h3>
            <div className="space-y-3 mb-6">
              {[
                { value: 'customer', label: 'Customer', icon: UserCheck },
                { value: 'admin', label: 'Admin', icon: Shield },
              ].map((role) => (
                <button
                  key={role.value}
                  onClick={() => handleRoleChange(showRoleModal, role.value)}
                  className="w-full text-left px-4 py-2 text-sm rounded-lg border hover:bg-walnut-50 flex items-center gap-2"
                >
                  <role.icon className="w-4 h-4" />
                  {role.label}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() => setShowRoleModal(null)}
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

export default AdminUsers;