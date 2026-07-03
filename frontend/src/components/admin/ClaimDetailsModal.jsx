import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../api/axiosConfig';
import { FaPaw, FaMapMarkerAlt, FaUser, FaEnvelope, FaPhone, FaInfoCircle, FaCalendarAlt, FaPencilAlt, FaCheck, FaTimes, FaSpinner } from 'react-icons/fa';

const ClaimDetailsModal = ({ claimId, isOpen, onClose, onClaimUpdated }) => {
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!claimId || !isOpen) return;

    const fetchClaimDetails = async () => {
    
      setLoading(true);
      setError(null);
    try {
        const response = await API.get(`/claims/${claimId}`);
        if (response.data.success && response.data.data) {
          setClaim(response.data.data);
        } else {
          setError('Failed to load claim details');
        }
      } catch (err) {
        console.error('Error fetching claim details:', err);
        setError('Failed to load claim details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchClaimDetails();
  }, [claimId, isOpen]);

  if (!isOpen) return null;

  // Handle approve claim
  const handleApproveClaim = async () => {
    if (!window.confirm('Are you sure you want to approve this claim?')) {
      return;
    }

    setApproving(true);
    try {
      const response = await API.post(`/claims/${claimId}/approve`);
      if (response.data.success) {
        toast.success('Chat started with user');
        onClose();
        if (onClaimUpdated) onClaimUpdated();
        // Redirect to chat room
        navigate(`/admin/chats/${response.data.chat_room_id}`);
      } else {
        throw new Error(response.data.message || 'Failed to approve claim');
      }
    } catch (err) {
      console.error('Error approving claim:', err);
      toast.error(err.response?.data?.message || 'Failed to approve claim. Please try again.');
    } finally {
      setApproving(false);
    }
  };

  // Handle reject claim
  const handleRejectClaim = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setRejecting(true);
    try {
      const response = await API.post(`/claims/${claimId}/reject`, { 
        reason: rejectionReason 
      });
      
      if (response.data.success) {
        toast.success('Claim rejected successfully');
        onClose();
        if (onClaimUpdated) onClaimUpdated();
      } else {
        throw new Error(response.data.message || 'Failed to reject claim');
      }
    } catch (err) {
      console.error('Error rejecting claim:', err);
      toast.error(err.response?.data?.message || 'Failed to reject claim. Please try again.');
    } finally {
      setRejecting(false);
    }
  };

  // Section Header Component
  const SectionHeader = ({ icon, title }) => (
    <div className="mb-4">
      <div className="flex items-center">
        <div className="flex items-center">
          <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-opacity-10 bg-teal-500">
            {React.cloneElement(icon, { className: 'h-4 w-4 text-teal-600' })}
          </div>
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>
        </div>
        <div className="ml-4 flex-1 border-t border-gray-200"></div>
      </div>
    </div>
  );

  // Status badge component with icons
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      'PENDING': { 
        bg: 'bg-amber-50', 
        text: 'text-amber-800',
        icon: <FaPencilAlt className="mr-1.5 h-3 w-3" />
      },
      'APPROVED': { 
        bg: 'bg-green-50', 
        text: 'text-green-800',
        icon: <FaCheck className="mr-1.5 h-3 w-3" />
      },
      'REJECTED': { 
        bg: 'bg-red-50', 
        text: 'text-red-800',
        icon: <FaTimes className="mr-1.5 h-3 w-3" />
      },
      'FOUND': { 
        bg: 'bg-teal-50', 
        text: 'text-teal-800',
        icon: <FaPaw className="mr-1.5 h-3 w-3" />
      },
      'LOST': { 
        bg: 'bg-orange-50', 
        text: 'text-orange-800',
        icon: <FaPaw className="mr-1.5 h-3 w-3" />
      },
      'DEFAULT': {
        bg: 'bg-gray-50',
        text: 'text-gray-800',
        icon: <FaInfoCircle className="mr-1.5 h-3 w-3" />
      }
    };

    const config = statusConfig[status] || statusConfig['DEFAULT'];

    return (
      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.icon}
        {status || 'N/A'}
      </span>
    );
  };

  // Detail item component with improved styling
  const DetailItem = ({ icon, label, value, className = '', iconBg = 'bg-gray-50' }) => (
    <div className={`flex items-start ${className}`}>
      <div className={`mr-3 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${iconBg} bg-opacity-50`}>
        {React.cloneElement(icon, { className: 'h-3 w-3 text-gray-600' })}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-normal text-gray-500 truncate">{label}</p>
        <p className="text-sm font-medium text-gray-900 truncate">{value || 'N/A'}</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-5xl sm:w-full">
          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                {claim?.pet_name ? `${claim.pet_name}'s Claim` : 'Claim Details'}
              </h3>
              <button
                type="button"
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
                onClick={onClose}
              >
                <span className="sr-only">Close</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {claim && (
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge status={claim.claim_type} />
                <StatusBadge status={claim.status} />
                {claim.location && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    <FaMapMarkerAlt className="mr-1" /> {claim.location.split(',')[0]}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-600"></div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="m-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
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
          )}

          {claim && (
            <div className="bg-gray-50 p-6">
          {/* Main Content */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
            {/* Pet Image & Basic Info */}
            <div className="md:flex border-b border-gray-100">
              {/* Left Column - Pet Image (40%) */}
              <div className="md:w-2/5 p-6 border-r border-gray-100">
                <div className="rounded-xl overflow-hidden shadow-sm border border-gray-200">
                  {claim.image_url ? (
                    <img 
                      src={claim.image_url} 
                      alt={claim.pet_name || 'Pet'} 
                      className="w-full h-80 object-cover"
                    />
                  ) : (
                    <div className="w-full h-80 bg-gray-50 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                      <FaPaw className="h-16 w-16 mb-2 opacity-40" />
                      <span className="text-sm">No Image Available</span>
                    </div>
                  )}
                </div>
              </div>

                  {/* Right Column - Pet Details (60%) */}
                  <div className="md:w-3/5 p-6">
                    {/* Pet Name & Status */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">{claim.pet_name || 'Unknown Pet'}</h2>
                        <div className="flex space-x-2">
                          <StatusBadge status={claim.claim_type} />
                          <StatusBadge status={claim.status} />
                        </div>
                      </div>
                      {claim.location && (
                        <p className="text-gray-500 text-sm flex items-center mt-1">
                          <FaMapMarkerAlt className="mr-1.5 text-gray-400" /> {claim.location}
                        </p>
                      )}
                    </div>

                    {/* Pet Details Card */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-100">
                      <SectionHeader 
                        icon={<FaPaw />} 
                        title="Pet Details" 
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <DetailItem 
                          icon={<FaPaw />} 
                          label="Species" 
                          value={claim.species} 
                          iconBg="bg-teal-50"
                        />
                        <DetailItem 
                          icon={<FaPaw />} 
                          label="Breed" 
                          value={claim.breed || 'Unknown'} 
                          iconBg="bg-teal-50"
                        />
                        <DetailItem 
                          icon={<FaPaw />} 
                          label="Color" 
                          value={claim.color || 'Unknown'} 
                          iconBg="bg-teal-50"
                        />
                        <DetailItem 
                          icon={<FaPaw />} 
                          label="Age" 
                          value={claim.age || 'Unknown'} 
                          iconBg="bg-teal-50"
                        />
                        <DetailItem 
                          icon={<FaPaw />} 
                          label="Gender" 
                          value={claim.gender || 'Unknown'} 
                          iconBg="bg-teal-50"
                        />
                        <DetailItem 
                          icon={<FaMapMarkerAlt />} 
                          label="Location" 
                          value={claim.location || 'Unknown'} 
                          iconBg="bg-teal-50"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                      <SectionHeader 
                        icon={<FaInfoCircle />} 
                        title="Description" 
                      />
                      <div className="bg-blue-50 border border-dashed border-blue-100 rounded-lg p-4 bg-opacity-30">
                        <p className={`text-sm ${claim.description ? 'text-gray-800' : 'text-gray-500 italic'}`}>
                          {claim.description || 'No description provided by the reporter.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User Cards */}
                <div className="px-6 pb-6 grid md:grid-cols-2 gap-6 border-b border-gray-100">
                  {/* Reporter Card */}
                  <div className="bg-white rounded-lg p-5 border border-gray-100">
                    <SectionHeader 
                      icon={<FaUser />} 
                      title="Report Created By" 
                    />
                    <div className="space-y-4 pl-1">
                      <DetailItem 
                        icon={<FaUser />} 
                        label="Name" 
                        value={claim.reporter_name || 'N/A'} 
                        iconBg="bg-blue-50"
                      />
                      <DetailItem 
                        icon={<FaEnvelope />} 
                        label="Email" 
                        value={claim.reporter_email || 'N/A'} 
                        iconBg="bg-blue-50"
                      />
                      <DetailItem 
                        icon={<FaPhone />} 
                        label="Phone" 
                        value={claim.reporter_phone || 'N/A'} 
                        iconBg="bg-blue-50"
                      />
                    </div>
                  </div>

                  {/* Claimant Card */}
                  <div className="bg-white rounded-lg p-5 border border-gray-100 relative">
                    <div className="flex justify-between items-center">
                      <SectionHeader 
                        icon={<FaUser />} 
                        title="Claimant Details" 
                      />
                      {claim.claimant_email !== claim.reporter_email && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-100">
                          <FaInfoCircle className="mr-1 h-3 w-3" /> Different from reporter
                        </span>
                      )}
                    </div>
                    <div className="space-y-4 pl-1">
                      <DetailItem 
                        icon={<FaUser />} 
                        label="Name" 
                        value={claim.claimant_name || 'N/A'} 
                        iconBg="bg-blue-50"
                      />
                      <DetailItem 
                        icon={<FaEnvelope />} 
                        label="Email" 
                        value={claim.claimant_email || 'N/A'} 
                        iconBg="bg-blue-50"
                      />
                      <DetailItem 
                        icon={<FaPhone />} 
                        label="Phone" 
                        value={claim.claimant_phone || 'N/A'} 
                        iconBg="bg-blue-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Claim Details */}
                <div className="px-6 py-6">
                  <div className="bg-white rounded-lg p-5 border border-gray-100">
                    <SectionHeader 
                      icon={<FaInfoCircle />} 
                      title="Claim Information" 
                    />
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="bg-amber-50 bg-opacity-30 p-3 rounded-lg border border-amber-100">
                          <p className="text-xs font-medium text-amber-700 mb-1">Claim Type</p>
                          <div className="mt-1">
                            <StatusBadge status={claim.claim_type} />
                          </div>
                        </div>
                        <div className="bg-amber-50 bg-opacity-30 p-3 rounded-lg border border-amber-100">
                          <p className="text-xs font-medium text-amber-700 mb-1">Status</p>
                          <div className="mt-1">
                            <StatusBadge status={claim.status} />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="bg-amber-50 bg-opacity-30 p-3 rounded-lg border border-amber-100">
                          <DetailItem 
                            icon={<FaCalendarAlt />} 
                            label="Submitted Date" 
                            value={new Date(claim.created_at).toLocaleString()}
                            iconBg="bg-amber-100"
                          />
                        </div>
                        <div className="bg-amber-50 bg-opacity-30 p-3 rounded-lg border border-amber-100">
                          <p className="text-xs font-medium text-amber-700 mb-1">Claim Notes</p>
                          <div className="mt-1 bg-white p-2 rounded border border-amber-100">
                            <p className="text-sm text-gray-700">
                              {claim.notes || 'The user did not provide additional claim notes.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer with action buttons */}
          <div className="bg-white px-6 py-4 border-t border-gray-200 sticky bottom-0">
            <div className="flex flex-col sm:flex-row-reverse sm:justify-between sm:items-center">
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  type="button"
                  className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
                  onClick={handleApproveClaim}
                  disabled={loading || approving || rejecting || !claim || claim.status !== 'PENDING'}
                >
                  {approving ? (
                    <>
                      <FaSpinner className="animate-spin mr-2 h-4 w-4" />
                      Approving...
                    </>
                  ) : 'Approve Claim'}
                </button>
                {!showRejectForm ? (
                  <button
                    type="button"
                    className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    onClick={() => setShowRejectForm(true)}
                    disabled={loading || approving || rejecting || !claim || claim.status !== 'PENDING'}
                  >
                    Reject Claim
                  </button>
                ) : (
                  <div className="w-full">
                    <div className="mb-2">
                      <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700 mb-1">
                        Reason for Rejection <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="rejectionReason"
                        rows="3"
                        className="shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
                        placeholder="Please provide a reason for rejecting this claim..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        disabled={rejecting}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={handleRejectClaim}
                        disabled={!rejectionReason.trim() || rejecting}
                        className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {rejecting ? (
                          <>
                            <FaSpinner className="animate-spin mr-2 h-4 w-4" />
                            Submitting...
                          </>
                        ) : 'Submit Rejection'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowRejectForm(false);
                          setRejectionReason('');
                        }}
                        disabled={rejecting}
                        className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="mt-3 sm:mt-0 w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimDetailsModal;
