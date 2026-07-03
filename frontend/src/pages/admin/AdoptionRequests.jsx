import React, { useState, useEffect } from 'react';
import { getAllAdoptionRequests, updateAdoptionStatus } from '../../api/adminAPI';
import { FaTimes, FaPhone, FaEnvelope, FaMapMarkerAlt, FaPaw, FaCalendarAlt, FaVenusMars, FaWeight, FaInfoCircle, FaUser } from 'react-icons/fa';

const AdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllAdoptionRequests();
      if (response.success) {
        setRequests(response.requests || []);
      } else {
        throw new Error(response.message || 'Failed to fetch adoption requests');
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      setError(error.response?.data?.message || error.message || 'Error fetching adoption requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const response = await updateAdoptionStatus(id, status);
      if (response.success) {
        fetchRequests();
      } else {
        throw new Error(response.message || `Failed to ${status.toLowerCase()} request`);
      }
    } catch (error) {
      console.error(`Error ${status.toLowerCase()}ing request:`, error);
      alert(error.response?.data?.message || error.message || `Error ${status.toLowerCase()}ing request`);
    }
  };

  const handleApprove = (id) => handleStatusUpdate(id, 'Approved');
  const handleReject = (id) => handleStatusUpdate(id, 'Rejected');

  const openRequestDetails = (request) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A8D84] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={fetchRequests}
              className="mt-2 text-sm text-red-600 hover:text-red-500 font-medium"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sampleRequests = [
    {
      id: 'sample-1',
      user_name: 'Sarah Johnson',
      user_email: 'sarah.j@example.com',
      pet_name: 'Max',
      pet_breed: 'Golden Retriever',
      pet_image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
      status: 'Pending',
      request_date: new Date().toISOString(),
      description: 'Looking for a loving home for Max. He is 2 years old, vaccinated, and great with kids.'
    },
    {
      id: 'sample-2',
      user_name: 'Michael Chen',
      user_email: 'michael.c@example.com',
      pet_name: 'Luna',
      pet_breed: 'Siamese',
      pet_image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1443&q=80',
      status: 'Pending',
      request_date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      description: 'Luna is a 1-year-old Siamese cat looking for a quiet home. She is spayed and litter-trained.'
    }
  ];

  // Only show sample cards if there are actual requests
  const hasRequests = sampleRequests.length > 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-[#0C2B2C]">Adoption Requests</h2>
      </div>
      
      {hasRequests ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sampleRequests.map((request) => (
            <div key={request.id} className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow duration-300">
              <div className="md:flex">
                <div className="md:flex-shrink-0 md:w-48 h-48">
                  <img 
                    className="h-full w-full object-cover" 
                    src={request.pet_image} 
                    alt={request.pet_name} 
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-900">{request.pet_name}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      request.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{request.pet_breed}</p>
                  
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-900">Requested by:</p>
                    <p className="text-sm text-gray-600">{request.user_name}</p>
                    <p className="text-xs text-gray-500">{request.user_email}</p>
                  </div>
                  
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">{request.description}</p>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {new Date(request.request_date).toLocaleDateString()}
                    </span>
                    <div className="space-x-2">
                      <button 
                        onClick={() => openRequestDetails(request)}
                        className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-lg p-8 text-center">
          <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">No adoption requests yet</h3>
          <p className="mt-1 text-gray-500">There are no adoption requests at the moment.</p>
        </div>
      )}

      {/* Request Details Modal */}
      {isModalOpen && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold text-gray-900">
                  Adoption Request Details
                </h3>
                <button 
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <FaTimes className="w-6 h-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column - Pet Image */}
                <div className="bg-gray-100 rounded-xl overflow-hidden">
                  <img 
                    src={selectedRequest.pet_image} 
                    alt={selectedRequest.pet_name}
                    className="w-full h-64 md:h-full object-cover"
                  />
                </div>
                
                {/* Right Column - Details */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedRequest.pet_name}
                      <span className="ml-2 text-lg font-normal text-gray-600">
                        ({selectedRequest.pet_breed})
                      </span>
                    </h2>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedRequest.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      selectedRequest.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {selectedRequest.status}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center text-gray-700">
                      <FaPaw className="w-5 h-5 text-green-600 mr-2" />
                      <span>Pet Name: {selectedRequest.pet_name}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <FaVenusMars className="w-5 h-5 text-pink-500 mr-2" />
                      <span>Breed: {selectedRequest.pet_breed}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <FaUser className="w-5 h-5 text-blue-500 mr-2" />
                      <span>Requested by: {selectedRequest.user_name}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <FaEnvelope className="w-5 h-5 text-gray-500 mr-2" />
                      <a href={`mailto:${selectedRequest.user_email}`} className="text-blue-600 hover:underline">
                        {selectedRequest.user_email}
                      </a>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <FaCalendarAlt className="w-5 h-5 text-purple-500 mr-2" />
                      <span>Request Date: {new Date(selectedRequest.request_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                      <FaInfoCircle className="text-blue-500 mr-2" />
                      Additional Information
                    </h4>
                    <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">
                      {selectedRequest.description}
                    </p>
                  </div>
                  
                  {selectedRequest.status === 'Pending' && (
                    <div className="pt-4 border-t border-gray-200 flex justify-end space-x-3">
                      <button
                        onClick={() => {
                          handleApprove(selectedRequest.id);
                          closeModal();
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Approve Request
                      </button>
                      <button
                        onClick={() => {
                          handleReject(selectedRequest.id);
                          closeModal();
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Reject Request
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdoptionRequests;



