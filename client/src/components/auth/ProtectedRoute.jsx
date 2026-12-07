import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const ProtectedRoute = ({ children, role }) => {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user?.role !== role) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-walnut-700 mb-4">
            Access Denied
          </h1>
          <p className="text-walnut-600 mb-6">
            You don't have permission to access this page.
          </p>
          <a
            href="/"
            className="inline-block bg-walnut-600 hover:bg-walnut-700 text-white px-4 py-2 rounded-lg"
          >
            Go Home
          </a>
        </div>
      </div>
    );
  }

  return children || <Outlet />;
};

export default ProtectedRoute;