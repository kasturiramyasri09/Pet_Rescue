import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

const readStoredProfile = () => {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed) return null;
    if (!parsed.role) {
      const fallbackRole =
        localStorage.getItem('activeRole') ||
        (localStorage.getItem('adminToken') ? 'admin' : 'user');
      return { ...parsed, role: fallbackRole };
    }
    return parsed;
  } catch (error) {
    console.error('Failed to parse stored profile', error);
    localStorage.removeItem('user');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const storedToken = localStorage.getItem('token');
  const storedAdminToken = localStorage.getItem('adminToken');
  const storedRole =
    localStorage.getItem('activeRole') ||
    (storedAdminToken ? 'admin' : storedToken ? 'user' : null);

  const [auth, setAuth] = useState({
    token: storedToken,
    adminToken: storedAdminToken,
    user: readStoredProfile(),
    role: storedRole,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  const login = ({ token, profile, role }) => {
    if (!token) {
      throw new Error('Missing token');
    }

    const resolvedRole = role === 'admin' ? 'admin' : 'user';
    const profileWithRole = { ...profile, role: resolvedRole };

    localStorage.setItem('user', JSON.stringify(profileWithRole));
    localStorage.setItem('activeRole', resolvedRole);

    if (resolvedRole === 'admin') {
      localStorage.setItem('adminToken', token);
      localStorage.removeItem('token');
    } else {
      localStorage.setItem('token', token);
      localStorage.removeItem('adminToken');
    }

    setAuth({
      token: resolvedRole === 'user' ? token : null,
      adminToken: resolvedRole === 'admin' ? token : null,
      user: profileWithRole,
      role: resolvedRole,
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('user');
    localStorage.removeItem('activeRole');
    setAuth({
      token: null,
      adminToken: null,
      user: null,
      role: null,
    });
  };

  // Keep in sync when profile is updated from the Profile page or elsewhere
  const updateProfile = (updatedUser) => {
    setAuth((prev) => {
      const nextUser = { ...(prev.user || {}), ...(updatedUser || {}) };
      if (nextUser && Object.keys(nextUser).length) {
        localStorage.setItem('user', JSON.stringify(nextUser));
      }
      return {
        ...prev,
        user: nextUser,
      };
    });
  };

  const value = {
    ...auth,
    login,
    logout,
    updateProfile,
    loading,
    isAuthenticated: auth.role === 'admin' ? !!auth.adminToken : !!auth.token,
    isAdmin: auth.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
