import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@stores/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  console.log('🛡️ ProtectedRoute check:', { 
    hasToken: !!token, 
    hasUser: !!user,
    tokenPreview: token ? token.substring(0, 20) + '...' : 'none',
    localStorage: localStorage.getItem('authToken') ? 'present' : 'missing'
  });

  if (!token) {
    console.warn('🚫 No token found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  console.log('✅ Token verified, rendering protected content');
  return <>{children}</>;
};

export default ProtectedRoute;
