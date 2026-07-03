import axiosInstance from './axiosConfig';

export const registerUser = async (userData) => {
  try {
    const response = await axiosInstance.post('/users/register', userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Login failed';
    throw new Error(errorMessage);
  }
};

export const registerAdmin = async (payload) => {
  try {
    const response = await axiosInstance.post('/auth/admin/register', payload);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
    throw new Error(errorMessage);
  }
};

export const loginAdmin = async (credentials) => {
  try {
    const response = await axiosInstance.post('/auth/admin/login', credentials);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Admin login failed';
    throw new Error(errorMessage);
  }
};

// User management functions are now in adminAPI.js
// These are kept for backward compatibility but should use adminAPI.js instead
export const fetchAdminUsers = async () => {
  try {
    const { getAllUsers } = await import('./adminAPI');
    return await getAllUsers();
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteAdminUser = async (userId) => {
  try {
    const { deleteUser } = await import('./adminAPI');
    return await deleteUser(userId);
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('adminToken');
  localStorage.removeItem('user');
  localStorage.removeItem('activeRole');
};
