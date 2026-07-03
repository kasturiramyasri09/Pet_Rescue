import API from './axiosConfig';

// Pet Request Endpoints
export const reportFoundPet = async (petData) => {
  try {
    const response = await API.post('/pets/found', petData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const reportLostPet = async (petData) => {
  try {
    const response = await API.post('/pets/lost', petData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getMyPetRequests = async () => {
  try {
    const response = await API.get('/pets/my-requests');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// User Profile Endpoints
export const getCurrentUserProfile = async () => {
  try {
    const response = await API.get('/users/profile');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateUserProfile = async (profileData) => {
  try {
    const response = await API.put('/users/profile', profileData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const changePassword = async (passwordData) => {
  try {
    const response = await API.put('/users/change-password', passwordData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteUserAccount = async (password) => {
  try {
    const response = await API.delete('/users', {
      data: { password }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin-Only User Endpoints
export const getAllUsersAdmin = async () => {
  try {
    const token = localStorage.getItem('adminToken');
    console.log('Current admin token:', token ? 'Token exists' : 'No token found');
    
    const response = await API.get('/admins/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Users API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error in getAllUsersAdmin:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    throw error.response?.data || { message: error.message };
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await API.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get current user's reports
export const getMyReports = async () => {
  try {
    const response = await API.get('/reports/my-reports');
    return response.data;
  } catch (error) {
    console.error('Error fetching user reports:', error);
    throw error.response?.data || error.message;
  }
};

// Delete a report
export const deleteReport = async (reportId) => {
  try {
    const response = await API.delete(`/reports/${reportId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting report:', error);
    throw error.response?.data || error.message;
  }
};

// Get status history for a report
export const getReportStatusHistory = async (reportId) => {
  try {
    console.log('🔍 [DEBUG] Starting getReportStatusHistory with reportId:', reportId);
    
    if (!reportId) {
      console.error('❌ [ERROR] No reportId provided to getReportStatusHistory');
      throw new Error('Report ID is required');
    }
    
    const url = `/reports/${reportId}/status-history`;
    console.log(`🔍 [DEBUG] Making API call to: ${url}`);
    
    // Log the current API configuration
    console.log('🔍 [DEBUG] API baseURL:', API.defaults.baseURL);
    console.log('🔍 [DEBUG] Request headers:', API.defaults.headers);
    
    const response = await API.get(url);
    console.log('✅ [DEBUG] Raw API response:', {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data: response.data
    });
    
    // Log the response data structure
    if (response && response.data) {
      console.log('✅ [DEBUG] Response data:', response.data);
      console.log('✅ [DEBUG] History data:', response.data.data);
    }
    
    // Return the data array from the response
    return {
      success: true,
      data: response.data.data || []
    };
  } catch (error) {
    console.error('❌ [ERROR] Error in getReportStatusHistory:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
      config: error.config,
      response: {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers
      }
    });
    
    // Re-throw the error to be caught by the caller
    throw error;
  }
};

