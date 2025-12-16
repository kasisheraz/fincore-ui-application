import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuthStore } from '@stores/authStore';
import Button from '@components/Button';
import Input from '@components/Input';
import Alert from '@components/Alert';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  console.log('🔍 LoginPage render:', { 
    hasToken: !!token, 
    isLoading,
    hasError: !!error,
    localStorageToken: localStorage.getItem('authToken') ? 'present' : 'missing'
  });

  // Redirect if already logged in (after all hooks)
  if (token) {
    console.log('🔄 Token found in LoginPage, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('📝 Form submitted with username:', formData.username);
    try {
      await login(formData);
      console.log('✅ Login successful!');
      
      // Verify token was set
      const tokenAfterLogin = localStorage.getItem('authToken');
      console.log('💾 Token in localStorage:', tokenAfterLogin ? 'YES' : 'NO');
      
      // Small delay to ensure state update completes
      setTimeout(() => {
        console.log('🚀 Navigating to dashboard');
        navigate('/dashboard', { replace: true });
      }, 100);
    } catch (err) {
      console.error('❌ Login failed in component:', err);
      // Error is already set in the store by authStore
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            <span className="text-blue-600">Fincore</span> User Management
          </h2>
          <p className="mt-2 text-gray-600">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert type="error" message={error} onClose={clearError} />
          )}
          
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <p className="text-sm text-blue-700">
              <strong>Backend Status:</strong> Check console for connection details
            </p>
          </div>

          <Input
            label="Username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            required
            disabled={isLoading}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={isLoading}
          />

          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full"
          >
            Sign in
          </Button>
        </form>

        <div className="text-center text-sm text-gray-600">
          <p>Test credentials:</p>
          <p>Username: <code className="bg-gray-100 px-2 py-1 rounded">testuser</code></p>
          <p>Password: <code className="bg-gray-100 px-2 py-1 rounded">password123</code></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
