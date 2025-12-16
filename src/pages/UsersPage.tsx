import React, { useEffect, useState } from 'react';
import Header from '@components/Header';
import Sidebar from '@components/Sidebar';
import Button from '@components/Button';
import Alert from '@components/Alert';
import { useUserStore } from '@stores/userStore';

const UsersPage: React.FC = () => {
  const {
    users,
    isLoading,
    error,
    currentPage,
    totalPages,
    pageSize,
    fetchUsers,
    deleteUser,
    clearError,
  } = useUserStore();

  const [deleteError, setDeleteError] = useState<string | null>(null);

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
        setDeleteError(null);
      } catch (err) {
        setDeleteError(err instanceof Error ? err.message : 'Failed to delete user');
      }
    }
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
              <a href="/users/create" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Create New User
              </a>
            </div>

            {error && <Alert type="error" message={error} onClose={clearError} />}
            {deleteError && (
              <Alert type="error" message={deleteError} onClose={() => setDeleteError(null)} />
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
                          <a
                            href={`/users/${user.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </a>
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
