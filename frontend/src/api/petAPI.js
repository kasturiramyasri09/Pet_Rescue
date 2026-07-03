import axiosInstance from './axiosConfig';

// Unified Report Submission Endpoint
export const submitReport = async (reportData) => {
  console.log('Submitting report with data:', JSON.stringify(reportData, null, 2));
  
  try {
    // Prepare the complete report data with all required fields
    const reportPayload = {
      report_type: reportData.report_type,  // 'Lost' or 'Found'
      title: reportData.title || `${reportData.report_type} ${reportData.species || 'Pet'}`,
      pet_name: reportData.pet_name || 'Unknown',
      species: reportData.species || 'dog',
      breed: reportData.breed || 'Unknown',
      color: reportData.color || 'Unknown',
      age: reportData.age ? parseInt(reportData.age) : 0,
      gender: reportData.gender || 'Unknown',
      description: reportData.description || 'No description provided',
      location: reportData.location,
      report_date: reportData.report_date || new Date().toISOString().split('T')[0],
      contact_name: reportData.contact_name,
      contact_phone: reportData.contact_phone,
      contact_email: reportData.contact_email || '',
      image_url: reportData.image_url || null,
      status: 'pending'  // Default status
    };

    // Let axiosInstance inject the correct Authorization header
    const response = await axiosInstance.post('/reports', reportPayload);
    
    console.log('Report submission successful:', response.data);
    return response.data;
    
  } catch (error) {
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data
    });
    
    throw error.response?.data || { 
      success: false, 
      message: error.message || 'Failed to submit report' 
    };
  }
};

// Legacy endpoints (kept for backward compatibility if needed)
export const reportLostPet = async (petData) => {
  try {
    const reportData = {
      report_type: 'Lost',
      location: petData.location,
      date_time: petData.lastSeen || petData.date_time,
      contact_name: petData.contactName,
      contact_phone: petData.contactPhone,
      title: petData.title || `${petData.petType || 'Pet'} - ${petData.petName || 'Unknown'}`,
      description: petData.details || petData.description,
      image_url: petData.image || petData.image_url,
    };
    return await submitReport(reportData);
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const reportFoundPet = async (petData) => {
  try {
    const reportData = {
      report_type: 'Found',
      location: petData.location,
      date_time: petData.lastSeen || petData.date_time,
      contact_name: petData.contactName,
      contact_phone: petData.contactPhone,
      title: petData.title || `${petData.petType || 'Pet'} - ${petData.petName || 'Unknown'}`,
      description: petData.details || petData.description,
      image_url: petData.image || petData.image_url,
    };
    return await submitReport(reportData);
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getMyLostPets = async () => {
  try {
    const response = await axiosInstance.get('/pets/my-lost-pets');
    return response.data;
  } catch (error) {
    console.error('Error fetching lost pets:', error);
    throw error.response?.data || { message: 'Failed to fetch lost pets' };
  }
};

export const getMyFoundPets = async () => {
  try {
    const response = await axiosInstance.get('/pets/my-found-pets');
    return response.data;
  } catch (error) {
    console.error('Error fetching found pets:', error);
    throw error.response?.data || { message: 'Failed to fetch found pets' };
  }
};

