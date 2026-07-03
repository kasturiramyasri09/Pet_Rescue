import React from 'react';
import { NavLink } from 'react-router-dom';

const AdminSidebar = () => {
  const menuItems = [
    { path: '/admin-dashboard', label: 'Dashboard Overview', icon: '📊' },
    { path: '/admin-dashboard/pets', label: 'Active Pets', icon: '🐾' },
    { path: '/admin-dashboard/adoption-requests', label: 'Adoption Requests', icon: '📋' },
    { path: '/admin-dashboard/chat-requests', label: 'Chat Requests', icon: '💬' },
    { path: '/admin-dashboard/reports', label: 'Rescue Reports', icon: '📢' },
    { path: '/admin-dashboard/users', label: 'Users', icon: '👥' },
    { path: '/admin-dashboard/add-pet', label: 'Add New Pet', icon: '➕' },
    { path: '/admin-dashboard/logs', label: 'Logs', icon: '📝' },
  ];

  return (
    <div className="w-64 bg-[#0C2B2C] text-white min-h-screen fixed left-0 top-0 pt-16">
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                    isActive
                      ? 'bg-[#1A8D84] text-white shadow-lg'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default AdminSidebar;



