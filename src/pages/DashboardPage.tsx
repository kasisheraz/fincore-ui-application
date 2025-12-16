import React, { useEffect } from 'react';
import { useAuthStore } from '@stores/authStore';
import { useUserStore } from '@stores/userStore';
import Header from '@components/Header';
import Sidebar from '@components/Sidebar';

const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const totalElements = useUserStore((state) => state.totalElements);
  const fetchUsers = useUserStore((state) => state.fetchUsers);

  useEffect(() => {
    fetchUsers(0, 10);
  }, []);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalElements}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-500 text-sm font-medium">Your Account</h3>
                <p className="text-lg font-medium text-gray-900 mt-2">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-500 text-sm font-medium">Email</h3>
                <p className="text-sm text-gray-900 mt-2 break-all">{user?.email}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Welcome</h2>
              <p className="text-gray-600 mb-4">
                Welcome to Fincore User Management System. This application allows you to manage users, view profiles, and perform administrative tasks.
              </p>
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="text-blue-900 font-medium">Getting Started</p>
                <ul className="text-blue-800 text-sm mt-2 space-y-1">
                  <li>• Navigate to Users to view all users</li>
                  <li>• Click Create User to add a new user</li>
                  <li>• Visit My Profile to update your information</li>
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
