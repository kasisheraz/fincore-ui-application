import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '@components/Header';
import Sidebar from '@components/Sidebar';
import Button from '@components/Button';
import Alert from '@components/Alert';
import CreateUserModal from '@components/CreateUserModal';
import EditUserModal from '@components/EditUserModal';
import { useUserStore } from '@stores/userStore';
import type { User } from '../types/user';

const UsersPage: React.FC = () => {
  const users = useUserStore((state) => state.users);
  const isLoading = useUserStore((state) => state.isLoading);
  const error = useUserStore((state) => state.error);
  const currentPage = useUserStore((state) => state.currentPage);
  const totalPages = useUserStore((state) => state.totalPages);
  const pageSize = useUserStore((state) => state.pageSize);
  const fetchUsers = useUserStore((state) => state.fetchUsers);
  const createUser = useUserStore((state) => state.createUser);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);
  const clearError = useUserStore((state) => state.clearError);

  const [actionError, setActionError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers(0, 10);
  }, []);

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      fetchUsers(currentPage - 1, pageSize);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      fetchUsers(currentPage + 1, pageSize);
    }
  };

  const handleDelete = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(userId);
        setActionError(null);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to delete user');
      }
    }
  };

  const handleCreateUser = async (userData: any) => {
    try {
      await createUser(userData);
      await fetchUsers(currentPage, pageSize);
      setActionError(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create user');
      throw err;
    }
  };

  const handleEditUser = async (userData: any) => {
    if (!selectedUser) return;
    try {
      await updateUser(selectedUser.id, userData);
      await fetchUsers(currentPage, pageSize);
      setActionError(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update user');
      throw err;
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Users</h1>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                Create New User
              </Button>
            </div>

            <CreateUserModal
              isOpen={isCreateModalOpen}
              onClose={() => setIsCreateModalOpen(false)}
              onSubmit={handleCreateUser}
              isLoading={isLoading}
            />

            {selectedUser && (
              <EditUserModal
                isOpen={isEditModalOpen}
                onClose={() => {
                  setIsEditModalOpen(false);
                  setSelectedUser(null);
                }}
                onSubmit={handleEditUser}
                user={selectedUser}
                isLoading={isLoading}
              />
            )}

            {error && <Alert type="error" message={error} onClose={clearError} />}
            {actionError && (
              <Alert type="error" message={actionError} onClose={() => setActionError(null)} />
            )}

            {isLoading && !users.length ? (
              <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading users...</div>
              </div>
            ) : users.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <p className="text-gray-500">No users found</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Username
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {user.firstName} {user.lastName}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{user.username}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              user.status === 'ACTIVE'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm space-x-2">
                          <Link
                            to={`/users/${user.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => openEditModal(user)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="bg-gray-50 px-6 py-4 flex justify-between items-center">
                  <p className="text-sm text-gray-500">
                    Page {currentPage + 1} of {totalPages}
                  </p>
                  <div className="space-x-2">
                    <Button
                      onClick={handlePreviousPage}
                      disabled={currentPage === 0}
                      variant="secondary"
                      size="sm"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={handleNextPage}
                      disabled={currentPage >= totalPages - 1}
                      variant="secondary"
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UsersPage;
