import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationIcon from '../notifications/NotificationIcon';
import { FaHome, FaUser, FaCog, FaSignOutAlt, FaChevronDown } from 'react-icons/fa';

const AdminHeader = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white shadow-md z-40 flex items-center justify-between px-6">
      {/* Left side - Logo */}
      <Link to="/" className="text-2xl font-bold text-[#0C5B55] tracking-tight">
        <span className="bg-gradient-to-r from-[#0C5B55] via-[#1A8D84] to-[#D96E8A] bg-clip-text text-transparent">
          🐾 PetRescue
        </span>
      </Link>

      {/* Right side - Navigation */}
      <div className="flex items-center space-x-6">
        <div className="flex items-center">
          <NotificationIcon />
        </div>
        
        <div className="relative flex items-center" ref={dropdownRef}>
          {/* Admin Badge */}
          <span className="px-2 py-1 bg-[#1A8D84] text-white text-xs font-semibold rounded-full">
            Admin
          </span>
          
          {/* Profile Avatar with Dropdown */}
          <div className="relative ml-3">
            <button
              onClick={toggleDropdown}
              className="flex items-center focus:outline-none"
              aria-expanded={isDropdownOpen}
              aria-haspopup="true"
            >
              <div className="w-10 h-10 rounded-full bg-white border-2 border-[#E6ECEB] shadow-sm flex items-center justify-center overflow-hidden">
                {user?.profileImage ? (
                  <img 
                    src={user.profileImage} 
                    alt={user.name || 'User'} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[#1A8D84] text-sm font-medium">
                    {userInitials}
                  </span>
                )}
              </div>
              <FaChevronDown 
                className={`ml-1 text-[#4A5562] text-xs transition-transform ${isDropdownOpen ? 'transform rotate-180' : ''}`} 
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur rounded-xl shadow-lg p-2 z-50 border border-[#E6ECEB]">
              <div className="space-y-1">
                <div className="px-4 py-3 border-b border-[#F1F5F4] mb-1">
                  <p className="text-sm font-medium text-[#1F2E2F]">{user?.name || 'User'}</p>
                  <p className="text-xs text-[#6B7C85] truncate">{user?.email || ''}</p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center px-4 py-2.5 text-sm text-[#1F2E2F] rounded-lg hover:bg-[#F5FBF9] hover:text-[#1A8D84] transition-colors"
                >
                  <FaUser className="mr-3 text-[#4A5562]" />
                  My Profile
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center px-3 py-2 text-sm text-[#1F2E2F] rounded-lg hover:bg-[#F5FBF9] hover:text-[#1A8D84] transition-colors"
                >
                  <FaCog className="mr-3 text-[#4A5562]" />
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-3 py-2 text-sm text-[#B42318] rounded-lg hover:bg-[#FEF3F2] transition-colors"
                >
                  <FaSignOutAlt className="mr-3" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;



