import { useEffect } from 'react';
import useAuthStore from '@/store/authStore';

const useAuth = () => {
  const { user, isAuthenticated, isLoading, initialize, logout } = useAuthStore();

  useEffect(() => {
    if (!user && !isLoading) {
      initialize();
    }
  }, [user, isLoading, initialize]);

  return {
    user,
    isAuthenticated,
    isLoading,
    logout,
  };
};

export default useAuth;