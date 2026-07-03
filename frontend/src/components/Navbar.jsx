import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationIcon from './notifications/NotificationIcon';

const Navbar = () => {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/');
  };

  const guestLinks = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const authLinks = [
    { label: 'Home', to: '/' },
    { label: 'Report Lost', to: '/report?type=lost' },
    { label: 'Report Found', to: '/report?type=found' },
    { label: 'Browse Pets', to: '/browse' }
  ];

  const profileMenu = [
    { label: 'Profile', to: '/profile' },
    { label: 'Dashboard', to: '/user-dashboard' },
    { label: 'My Reports', to: '/my-reports' },
    { label: 'My Chats', to: '/chats' },
  ];

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((segment) => segment[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'PR';

  return (
    <nav className="fixed top-0 left-0 right-0 bg-[#FFF4E1]/95 backdrop-blur-xl shadow-md z-50 border-b border-[#F1E2CA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <Link
            to="/"
            className="text-2xl font-bold text-[#0C5B55] tracking-tight drop-shadow-sm hover:text-[#1A8D84] transition"
          >
            <span className="bg-gradient-to-r from-[#0C5B55] via-[#1A8D84] to-[#D96E8A] bg-clip-text text-transparent">
              🐾 PetRescue
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            {(isAuthenticated ? authLinks : guestLinks).map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-[#1F2E2F] hover:text-[#1A8D84] font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}

            {/* Admin Dashboard Link */}
            {isAuthenticated && isAdmin && (
              <Link
                to="/admin-dashboard"
                className="text-[#1F2E2F] hover:text-[#1A8D84] font-medium transition-colors"
              >
                Admin
              </Link>
            )}

            {/* Login Button or Profile Dropdown */}
            {!isAuthenticated ? (
              <Link
                to="/login"
                className="bg-[#1A8D84] text-white px-5 py-2 rounded-2xl shadow-sm hover:bg-[#15766E] transition-colors font-semibold"
              >
                Login
              </Link>
            ) : (
              <div className="flex items-center space-x-4">
                <NotificationIcon />
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 focus:outline-none"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#1A8D84] flex items-center justify-center text-white font-medium">
                      {initials}
                    </div>
                    <svg
                      className={`w-4 h-4 text-gray-500 transition-transform ${
                        dropdownOpen ? 'transform rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                      {profileMenu.map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setDropdownOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {item.label}
                        </Link>
                      ))}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
