import React from 'react';

const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-gray-800 text-white">
      <nav className="p-6">
        <ul className="space-y-2">
          <li>
            <a
              href="/dashboard"
              className="block px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Dashboard
            </a>
          </li>
          <li>
            <a
              href="/users"
              className="block px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Users
            </a>
          </li>
          <li>
            <a
              href="/users/create"
              className="block px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Create User
            </a>
          </li>
          <li>
            <a
              href="/profile"
              className="block px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              My Profile
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
