import axiosInstance from './axiosConfig';

// Pet Request Management APIs
export const getAllPetRequests = async (status = '') => {
  try {
    const url = status ? `/admin/pet-requests?status=${status}` : '/admin/pet-requests';
    const response = await axiosInstance.get(url);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getPetRequestById = async (requestId) => {
  try {
    const response = await axiosInstance.get(`/admin/pet-requests/${requestId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updatePetRequestStatus = async (requestId, status) => {
  try {
    if (!['pending', 'accepted', 'rejected'].includes(status)) {
      throw new Error('Invalid status. Must be one of: pending, accepted, rejected');
    }
    
    const response = await axiosInstance.put(
      `/admin/pet-requests/${requestId}/status`,
      { status }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// User Management APIs
export const getTotalUsersCount = async () => {
  try {
    const response = await axiosInstance.get('/admins/users/count');
    return response.data.count;
  } catch (error) {
    console.error('Error fetching total users count:', error);
    throw error.response?.data || error.message;
  }
};

export const getAllUsers = async () => {
  try {
    const response = await axiosInstance.get('/admins/users');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteUser = async (userId) => {
  try {
    if (!userId) {
      throw new Error('No user ID provided for deletion');
    }

    const token = localStorage.getItem('adminToken');
    if (!token) {
      throw new Error('Admin authentication required');
    }

    console.log('Sending delete request for user ID:', userId);
    
    const response = await axiosInstance.delete(`/admins/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return response.data;
  } catch (error) {
    const errorData = {
      status: error.response?.status,
      message: error.message,
      response: error.response?.data,
      userId: userId
    };
    console.error('Delete user error:', errorData);
    throw error.response?.data || { message: error.message };
  }
};

// Pet Management APIs
export const getAllPets = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.type) params.append('type', filters.type);
    
    console.log('Fetching pets with filters:', Object.fromEntries(params));
    
    const queryString = params.toString();
    const url = `/admins/pets${queryString ? `?${queryString}` : ''}`;
    const response = await axiosInstance.get(url);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Helper function to extract numeric age from string like "2 years" or "6 months"
const extractAge = (ageValue) => {
  if (typeof ageValue === 'number') return ageValue;
  if (!ageValue) return 0;
  
  // Try to extract first number from string
  const match = String(ageValue).match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

export const addPet = async (petData) => {
  try {
    // Map form fields to API format
    const apiData = {
      name: petData.name,
      age: extractAge(petData.age),
      breed: petData.breed,
      type: petData.species || petData.type,
      description: petData.description || '',
      gender: petData.gender,
      status: petData.status || 'Available',
      image_url: petData.image || petData.image_url,
    };
    
    const response = await axiosInstance.post('/pets/admin', apiData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updatePet = async (petId, petData) => {
  try {
    const formData = new FormData();
    
    // Add all fields to formData
    Object.keys(petData).forEach(key => {
      if (key === 'image' && petData[key] instanceof File) {
        formData.append('image', petData[key]);
      } else if (petData[key] !== undefined && petData[key] !== null) {
        formData.append(key, petData[key]);
      }
    });
    console.log('Sending update for pet:', petId, 'with data:', Object.fromEntries(formData));
    
    const response = await axiosInstance.put(`/pets/${petId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Update pet error:', error);
    throw error.response?.data || error.message;
  }
};

export const deletePet = async (petId) => {
  if (!petId) {
    throw new Error('Pet ID is required for deletion');
  }
  
  try {
    // Updated endpoint to match the backend route
    const response = await axiosInstance.delete(`/pets/${petId}`);
    return response.data;
  } catch (error) {
    console.error('Error in deletePet:', error);
    throw error.response?.data || error.message;
  }
};

// Adoption Management APIs
export const getAllAdoptionRequests = async () => {
  try {
    const token = localStorage.getItem('adminToken');
    const response = await axiosInstance.get('/admins/adoptions', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error in getAllAdoptionRequests:', error);
    throw error.response?.data || { message: error.message };
  }
};

export const updateAdoptionStatus = async (adoptionId, status) => {
  try {
    const token = localStorage.getItem('adminToken');
    const response = await axiosInstance.put(
      `/admins/adoptions/${adoptionId}/status`, 
      { status },
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error in updateAdoptionStatus:', error);
    throw error.response?.data || { message: error.message };
  }
};

// ===============================
// Admin Accepted Pets
// ===============================

export const getAcceptedPets = async () => {
  try {
    const response = await axiosInstance.get('/admin/pets/accepted');
    return response.data;
  } catch (error) {
    console.error('Error fetching accepted pets:', error);
    throw error.response?.data || error.message;
  }
};

// ===============================
// Rescue Reports (ADMIN)
// ===============================
export const getAllRescueReports = async () => {
  try {
    const token = localStorage.getItem("adminToken");

    const response = await axiosInstance.get("/rescue-reports", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching rescue reports:", error);
    throw error.response?.data || error.message;
  }
};

//Update Report Status (Admin action: Approved / Rejected / In Progress...)

export const updateRescueReportStatus = async (reportId, status, admin_notes = "") => {
  try {
    const token = localStorage.getItem("adminToken");

    // Use the correct endpoint based on the action
    const endpoint = status === 'approved' 
      ? `/admins/reports/${reportId}/approve`
      : `/admins/reports/${reportId}/reject`;

    const response = await axiosInstance.patch(
      endpoint,
      { reason: admin_notes }, // Changed from admin_notes to reason to match backend
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating report status:", error);
    throw error.response?.data || error.message;
  }
};

// Delete a rescue report
export const deleteRescueReport = async (reportId) => {
  try {
    const token = localStorage.getItem("adminToken");
    const response = await axiosInstance.delete(
      `/reports/${reportId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting report:", error);
    throw error.response?.data || error.message;
  }
};
