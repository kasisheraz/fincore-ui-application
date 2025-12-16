import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '@components/Header';
import Sidebar from '@components/Sidebar';
import Button from '@components/Button';
import Alert from '@components/Alert';
import { useUserStore } from '@stores/userStore';

const UserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const selectedUser = useUserStore((state) => state.selectedUser);
  const fetchUserById = useUserStore((state) => state.fetchUserById);
  const isLoading = useUserStore((state) => state.isLoading);
  const error = useUserStore((state) => state.error);
  const clearError = useUserStore((state) => state.clearError);

  useEffect(() => {
    if (id) {
      fetchUserById(id);
    }
  }, [id, fetchUserById]);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading user details...</div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !selectedUser) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-4xl mx-auto">
              {error && <Alert type="error" message={error} onClose={clearError} />}
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-500">User not found</p>
                <Button onClick={() => navigate('/users')} variant="secondary" className="mt-4">
                  Back to Users
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6 flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">User Details</h1>
              <div className="space-x-2">
                <Button onClick={() => navigate('/users')} variant="secondary">
                  Back to Users
                </Button>
              </div>
            </div>

            {error && <Alert type="error" message={error} onClose={clearError} />}

            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h2>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedUser.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {selectedUser.status}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500">First Name</label>
                    <p className="mt-1 text-gray-900">{selectedUser.firstName}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Last Name</label>
                    <p className="mt-1 text-gray-900">{selectedUser.lastName}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p className="mt-1 text-gray-900">{selectedUser.email}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Username</label>
                    <p className="mt-1 text-gray-900">{selectedUser.username}</p>
                  </div>

                  {selectedUser.phone && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone</label>
                      <p className="mt-1 text-gray-900">{selectedUser.phone}</p>
                    </div>
                  )}

                  {selectedUser.dateOfBirth && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Date of Birth</label>
                      <p className="mt-1 text-gray-900">
                        {new Date(selectedUser.dateOfBirth).toLocaleDateString()}
                      </p>
                    </div>
                  )}

                  {selectedUser.city && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">City</label>
                      <p className="mt-1 text-gray-900">{selectedUser.city}</p>
                    </div>
                  )}

                  {selectedUser.country && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Country</label>
                      <p className="mt-1 text-gray-900">{selectedUser.country}</p>
                    </div>
                  )}
                </div>

                {selectedUser.address && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Address</label>
                    <p className="mt-1 text-gray-900">{selectedUser.address}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Created At</label>
                    <p className="mt-1 text-gray-900">
                      {new Date(selectedUser.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Updated At</label>
                    <p className="mt-1 text-gray-900">
                      {new Date(selectedUser.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDetailPage;
