import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const linkClass = (path: string) => {
    return `block px-4 py-2 rounded-md transition-colors ${
      isActive(path)
        ? 'bg-gray-700 text-white font-medium'
        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
    }`;
  };

  return (
    <aside className="w-64 bg-gray-800 text-white">
      <nav className="p-6">
        <ul className="space-y-2">
          <li>
            <Link to="/dashboard" className={linkClass('/dashboard')}>
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/users" className={linkClass('/users')}>
              Users
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
