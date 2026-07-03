import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeIcon, DocumentTextIcon, ClockIcon, CheckCircleIcon, XCircleIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { getMyReports, deleteReport, getReportStatusHistory } from '../../api/userAPI';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [statusHistory, setStatusHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const navigate = useNavigate();

  const openReportDetails = async (report) => {
    try {
      console.log('🔍 [DEBUG] Report object:', JSON.stringify(report, null, 2));
      setLoadingHistory(true);
      setSelectedReport(report);
      
      // Try different possible ID fields
      const reportId = report.report_id || report.id || report.reportId;
      console.log('🔍 [DEBUG] Opening report details for ID:', reportId);
      
      if (reportId) {
        console.log('🔍 [DEBUG] Fetching status history for report ID:', reportId);
        try {
          console.log('🔍 [DEBUG] Calling getReportStatusHistory with ID:', reportId);
          const history = await getReportStatusHistory(reportId);
          console.log('✅ [DEBUG] Status history response:', history);
          setStatusHistory(history.data || []);
        } catch (error) {
          console.error('❌ [ERROR] Error in getReportStatusHistory call:', error);
          console.error('Error details:', {
            message: error.message,
            response: error.response?.data,
            stack: error.stack
          });
          setStatusHistory([]);
        }
      } else {
        console.warn('⚠️ [WARN] No report ID found in report object. Available keys:', Object.keys(report));
      }
      setIsModalOpen(true);
    } catch (error) {
      console.error('❌ [ERROR] Error in openReportDetails:', error);
      setStatusHistory([]);
      // Still show the modal even if history fails
      setSelectedReport(report);
      setIsModalOpen(true);
    } finally {
      setLoadingHistory(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedReport(null);
    setStatusHistory([]);
  };

  const handleDeleteClick = (report) => {
    setSelectedReport(report);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedReport) return;
    
    try {
      setIsDeleting(true);
      // Try multiple possible ID fields that might be used
      const reportId = selectedReport.id || selectedReport._id || selectedReport.report_id;
      
      if (!reportId) {
        console.error('Invalid report object:', selectedReport);
        throw new Error('Could not find report ID in the report object');
      }
      
      await deleteReport(reportId);
      // Refresh the reports list
      await fetchMyReports();
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Error deleting report:', error);
      alert(error.message || 'Failed to delete report. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      setLoading(true);
      const response = await getMyReports();
      const reportsData = response.reports || response.data?.reports || [];
      console.log('Reports data:', reportsData); // Debug log
      setReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load your reports. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { 
        label: 'Pending', 
        color: 'bg-yellow-100 text-yellow-800',
        icon: <ClockIcon className="h-4 w-4 mr-1" />
      },
      'approved': { 
        label: 'Approved', 
        color: 'bg-green-100 text-green-800',
        icon: <CheckCircleIcon className="h-4 w-4 mr-1" />
      },
      'rejected': { 
        label: 'Rejected', 
        color: 'bg-red-100 text-red-800',
        icon: <XCircleIcon className="h-4 w-4 mr-1" />
      },
    };

    const config = statusConfig[status?.toLowerCase()] || { 
      label: status || 'Unknown', 
      color: 'bg-gray-100 text-gray-800',
      icon: <DocumentTextIcon className="h-4 w-4 mr-1" />
    };
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getReportTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'lost':
        return '';
      case 'found':
        return '';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/90 backdrop-blur-sm shadow-lg mb-4">
            <div className="animate-pulse flex space-x-2">
              <div className="h-3 w-3 bg-[#1A8D84] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="h-3 w-3 bg-[#1A8D84] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="h-3 w-3 bg-[#1A8D84] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
          <h2 className="text-lg font-medium text-[#0C2B2C]">Loading your reports</h2>
          <p className="mt-1 text-sm text-[#4A5562]">Please wait while we fetch your data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading reports</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={fetchMyReports}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <svg className="-ml-0.5 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF] pt-24 pb-16 px-4">
      <div className="mx-auto max-w-5xl space-y-8 login-fade">
        {/* Header Card */}
        <div className="rounded-[32px] bg-teal-50 p-8 shadow-[0_30px_60px_rgba(12,91,85,0.12)]">
          <p className="text-xs uppercase tracking-[0.4em] text-[#1A8D84]">Reports</p>
          <h1 className="text-4xl font-semibold text-[#0C2B2C]">Your rescue timeline</h1>
          <p className="mt-2 text-[#4A5562]">
            Track every submission—lost, found, or adoption—across our verified NGO network.
          </p>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-[28px] border border-[#E6ECEB] bg-white/95 p-12 text-center shadow-[0_15px_35px_rgba(12,43,44,0.08)] backdrop-blur-sm">
            <DocumentTextIcon className="mx-auto h-16 w-16 text-[#1A8D84] opacity-20" />
            <h3 className="mt-4 text-lg font-medium text-[#0C2B2C]">No reports found</h3>
            <p className="mt-1 text-[#4A5562]">You haven't submitted any reports yet.</p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigate('/report-lost')}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-[#1A8D84] hover:bg-[#14746B] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1A8D84] transition-colors duration-200"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Create Your First Report
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
            {reports.map((report, index) => {
              const reportKey = `report-${report.id || 'no-id'}-${index}`;
              return (
                <div 
                  key={`report-${report.id}-${index}`} 
                  className={`relative rounded-[28px] border border-[#E6ECEB] bg-white/95 p-6 shadow-[0_15px_35px_rgba(12,43,44,0.05)] backdrop-blur-sm hover:shadow-[0_20px_40px_rgba(12,43,44,0.1)] transition-all duration-300 login-slide-up`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <span className={`absolute -left-1 -top-1 z-10 px-3 py-1 rounded-r-lg rounded-bl-lg text-xs font-medium shadow-sm ${
                    (report.report_type && report.report_type.toLowerCase() === 'lost') || 
                    (report.type && report.type.toLowerCase() === 'lost')
                      ? 'bg-yellow-100 text-yellow-800 border-l-4 border-yellow-400' 
                      : 'bg-green-100 text-green-800 border-l-4 border-green-400'
                  }`}>
                    {(report.report_type && report.report_type.toLowerCase() === 'lost') || 
                     (report.type && report.type.toLowerCase() === 'lost') 
                      ? 'Lost Pet' : 'Found Pet'}
                  </span>
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Pet Image */}
                    <div className="w-full md:w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden bg-gray-100">
                    {report.image_url ? (
                      <img
                        src={report.image_url.startsWith('http') 
                          ? report.image_url 
                          : `${process.env.REACT_APP_API_URL || ''}${report.image_url}`}
                        alt={report.pet_name || 'Pet'}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/no-image-placeholder.png';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                        <DocumentTextIcon className="h-10 w-10" />
                      </div>
                    )}
                  </div>
                  
                  {/* Report Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-[#E6F6F2] flex items-center justify-center text-[#1A8D84] flex-shrink-0">
                          <DocumentTextIcon className="h-5 w-5" />
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <h3 className="text-lg font-semibold text-[#0C2B2C]">
                              Pet Report
                            </h3>
                            <div className="ml-2">
                              {getStatusBadge(report.status)}
                            </div>
                          </div>
                          <p className="text-sm text-[#4A5562] mt-1">
                            {report.pet_name && (
                              <span className="font-medium">{report.pet_name} • </span>
                            )}
                            {report.breed || 'Unknown breed'} • {report.pet_type || 'Pet'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center text-sm text-[#4A5562]">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-[#7B8A92]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formatDate(report.updated_at || report.created_at)}
                      </div>
                      {report.location && (
                        <div className="flex items-center text-sm text-[#4A5562]">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-[#7B8A92]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {report.location}
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={() => openReportDetails(report)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-[#1A8D84] hover:bg-[#14746B] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1A8D84] transition-colors duration-200"
                      >
                        <EyeIcon className="-ml-1 mr-2 h-4 w-4" aria-hidden="true" />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );})}
          </div>
        )}
      </div>
      
      {/* Report Details Modal */}
      {isModalOpen && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedReport.report_type?.toLowerCase() === 'lost' ? 'Lost Pet Details' : 'Found Pet Details'}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  {selectedReport.image_url ? (
                    <img
                      src={selectedReport.image_url ? 
                        (selectedReport.image_url.startsWith('http') ? 
                          selectedReport.image_url : 
                          `${process.env.REACT_APP_API_URL || ''}${selectedReport.image_url}`) 
                        : ''}
                      alt={selectedReport.pet_name || 'Pet'}
                      className="w-full h-64 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/no-image-placeholder.svg';
                      }}
                    />
                  ) : (
                    <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                      <DocumentTextIcon className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Pet Information</h3>
                    <dl className="mt-2 space-y-2">
                      <div className="flex">
                        <dt className="w-32 text-sm font-medium text-gray-500">Name:</dt>
                        <dd className="text-sm text-gray-900">{selectedReport.pet_name || 'Not specified'}</dd>
                      </div>
                      <div className="flex">
                        <dt className="w-32 text-sm font-medium text-gray-500">Type:</dt>
                        <dd className="text-sm text-gray-900">{selectedReport.species || 'Not specified'}</dd>
                      </div>
                      <div className="flex">
                        <dt className="w-32 text-sm font-medium text-gray-500">Breed:</dt>
                        <dd className="text-sm text-gray-900">{selectedReport.breed || 'Not specified'}</dd>
                      </div>
                      <div className="flex">
                        <dt className="w-32 text-sm font-medium text-gray-500">Status:</dt>
                        <dd className="text-sm">{getStatusBadge(selectedReport.status)}</dd>
                      </div>
                    </dl>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Details</h3>
                    <dl className="mt-2 space-y-2">
                      <div className="flex">
                        <dt className="w-32 text-sm font-medium text-gray-500">Reported on:</dt>
                        <dd className="text-sm text-gray-900">{formatDate(selectedReport.created_at)}</dd>
                      </div>
                      {selectedReport.last_seen && (
                        <div className="flex">
                          <dt className="w-32 text-sm font-medium text-gray-500">
                            {selectedReport.type === 'lost' ? 'Last seen:' : 'Found on:'}
                          </dt>
                          <dd className="text-sm text-gray-900">{formatDate(selectedReport.last_seen)}</dd>
                        </div>
                      )}
                      {selectedReport.location && (
                        <div className="flex">
                          <dt className="w-32 text-sm font-medium text-gray-500">Location:</dt>
                          <dd className="text-sm text-gray-900">{selectedReport.location}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  
                  {selectedReport.description && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">Additional Information</h3>
                      <p className="mt-2 text-sm text-gray-600">{selectedReport.description}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Status History Section */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Status History</h3>
                {loadingHistory ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1A8D84] mx-auto"></div>
                    <p className="mt-2 text-sm text-gray-500">Loading history...</p>
                  </div>
                ) : statusHistory.length > 0 ? (
                  <div className="space-y-4">
                    {statusHistory.map((item, index) => (
                      <div 
                        key={`history-${item.history_id}-${index}`}
                        className="border-l-4 border-[#1A8D84] pl-4 py-2 bg-gray-50 rounded-r-lg"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">
                              Status changed to: <span className="capitalize">{item.status?.toLowerCase()}</span>
                            </p>
                            {item.notes && (
                              <p className="text-sm text-gray-600 mt-1">
                                <span className="font-medium">Note:</span> {item.notes}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">
                              {new Date(item.created_at).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(item.created_at).toLocaleTimeString()}
                            </p>
                            {item.changed_by_name && (
                              <p className="text-xs text-gray-500 mt-1">
                                by {item.changed_by_name}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No status history available</p>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex justify-between">
                <button
                  type="button"
                  onClick={() => handleDeleteClick(selectedReport)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <TrashIcon className="-ml-1 mr-2 h-4 w-4" />
                      Delete Report
                    </>
                  )}
                </button>
                <div className="space-x-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-red-600">
                  Delete Report
                </h3>
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="text-gray-400 hover:text-gray-500"
                  disabled={isDeleting}
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete this report? This action cannot be undone.
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Deleting...
                    </>
                  ) : (
                    'Delete Report'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReports;
