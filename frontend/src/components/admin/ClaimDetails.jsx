import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSpinner } from 'react-icons/fa';
import ClaimDetailsModal from './ClaimDetailsModal';

const ClaimDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [claim, setClaim] = useState(null);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(true);

  useEffect(() => {
    const fetchClaimDetails = async () => {
      try {
        setLoading(true);
        const response = await API.get(`/claims/${id}`);
        if (response.data.success) {
          setClaim(response.data.data);
        } else {
          throw new Error('Failed to load claim details');
        }
      } catch (err) {
        console.error('Error fetching claim details:', err);
        setError('Failed to load claim details. Please try again.');
        toast.error('Failed to load claim details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchClaimDetails();
    }
  }, [id]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    navigate(-1); // Go back to previous page
  };

  const handleClaimUpdated = () => {
    // This will be called when a claim is approved/rejected
    // You can add additional logic here if needed
    navigate('/admin-dashboard/chat-requests');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <FaSpinner className="animate-spin text-4xl text-teal-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-800 mb-6"
      >
        <FaArrowLeft className="mr-2" /> Back to List
      </button>

      {claim && (
        <ClaimDetailsModal
          claimId={claim.id}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onClaimUpdated={handleClaimUpdated}
        />
      )}
    </div>
  );
};

export default ClaimDetails;
