import React, { useState, useEffect } from 'react';
import { getAllRescueReports, updateRescueReportStatus, deleteRescueReport } from '../../api/adminAPI';
import { PencilIcon, XMarkIcon, CheckIcon, MagnifyingGlassIcon, FunnelIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';

const RescueReports = () => {
  const [allReports, setAllReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [status, setStatus] = useState('pending');
  const [notes, setNotes] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    type: 'all', // 'lost', 'found', 'all'
    status: 'all', // 'pending', 'approved', 'rejected', 'all'
    dateRange: 'all' // 'today', 'week', 'month', 'all'
  });
  const [showFilters, setShowFilters] = useState(false);

  
  const statusOptions = [
    { value: 'approved', label: 'Approve', color: 'bg-green-100 text-green-800' },
    { value: 'rejected', label: 'Reject', color: 'bg-red-100 text-red-800' },
  ];

  // Apply filters when allReports or filters change
  useEffect(() => {
    if (allReports.length > 0) {
      const filtered = applyFilters(allReports);
      setFilteredReports(filtered);
    }
  }, [allReports, searchTerm, filters]);

  // Initial data fetch
  useEffect(() => {
    fetchReports();
  }, []);

  const applyFilters = (reports) => {
    if (!reports || !Array.isArray(reports)) return [];
    
    const searchLower = searchTerm.toLowerCase();
    const now = new Date();
    
    return reports.filter(report => {
      if (!report) return false;
      
      // Search term filter
      if (searchTerm) {
        const title = report.title?.toLowerCase() || '';
        const petName = report.petName?.toLowerCase() || '';
        const description = report.description?.toLowerCase() || '';
        
        if (!title.includes(searchLower) && 
            !petName.includes(searchLower) && 
            !description.includes(searchLower)) {
          return false;
        }
      }
      
      // Type filter
      if (filters.type !== 'all') {
        const reportType = (report.report_type || '').toLowerCase();
        if ((filters.type === 'lost' && !reportType.includes('lost')) ||
            (filters.type === 'found' && !reportType.includes('found'))) {
          return false;
        }
      }
      
      // Status filter
      if (filters.status !== 'all') {
        const reportStatus = report.status?.toLowerCase();
        if (reportStatus !== filters.status.toLowerCase()) {
          return false;
        }
      }
      
      // Date range filter
      if (filters.dateRange !== 'all' && report.createdAt) {
        const reportDate = new Date(report.createdAt);
        const diffTime = now - reportDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (filters.dateRange === 'today' && diffDays > 1) return false;
        if (filters.dateRange === 'week' && diffDays > 7) return false;
        if (filters.dateRange === 'month' && diffDays > 30) return false;
      }
      
      return true;
    });
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await getAllRescueReports();
      
      // Handle different possible response formats
      let reportsData = [];
      
      if (response) {
        if (Array.isArray(response)) {
          reportsData = response;
        } else if (response.data) {
          reportsData = Array.isArray(response.data) ? response.data : 
                       response.data?.reports || [];
        } else if (response.reports) {
          reportsData = Array.isArray(response.reports) ? response.reports : [];
        }
      }
      
      console.log('Fetched reports:', reportsData);
      
      // Save all reports
      setAllReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
      alert(error.message || 'Error fetching reports');
      setAllReports([]); // Set empty array on error
      setFilteredReports([]);
    } finally {
      setLoading(false);
    }
  };

  const getReportId = (report) => {
    if (!report) return null;
    return report.report_id || report.id || report._id || null;
  };

  const openStatusModal = (report) => {
    // Ensure we have a valid report with an ID
    if (!report || (!report.report_id && !report.id && !report._id)) {
      console.error('Invalid report object:', report);
      alert('Cannot update status: Invalid report data');
      return;
    }
    
    setCurrentReport(report);
    // Default to 'approved' when opening the modal
    setStatus('approved');
    setNotes(report.notes || report.adminNotes || '');
    setIsModalOpen(true);
  };

  const openDeleteModal = (report) => {
    if (!report || (!report.report_id && !report.id && !report._id)) {
      console.error('Invalid report object:', report);
      alert('Cannot delete: Invalid report data');
      return;
    }
    setCurrentReport(report);
    setIsDeleteModalOpen(true);
  };

  const openViewModal = (report) => {
    console.log('Current Report Data:', report); // Log the report data
    setCurrentReport(report);
    setIsViewModalOpen(true);
  };

  const handleDeleteReport = async () => {
    if (!currentReport) return;
    
    const reportId = getReportId(currentReport);
    if (!reportId) {
      alert('Cannot delete: Invalid report ID');
      return;
    }

    try {
      setIsDeleting(true);
      await deleteRescueReport(reportId);
      // Remove the deleted report from the list
      setAllReports(prevReports => 
        prevReports.filter(report => getReportId(report) !== reportId)
      );
      setIsDeleteModalOpen(false);
      // Show success message or notification here if needed
    } catch (error) {
      console.error('Error deleting report:', error);
      alert(error.message || 'Failed to delete report');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!currentReport) {
      alert('No report selected');
      return;
    }

    try {
      const reportId = getReportId(currentReport);
      if (!reportId) {
        throw new Error('Invalid report ID. Please try refreshing the page.');
      }
      
      // Ensure the status is valid
      if (!['approved', 'rejected'].includes(status)) {
        throw new Error('Invalid status. Must be either approved or rejected');
      }
      
      await updateRescueReportStatus(
        reportId,
        status, // Use status directly since we've already validated it
        notes
      );
      
      setIsModalOpen(false);
      setCurrentReport(null);
      setNotes('');
      await fetchReports();
    } catch (error) {
      console.error('Error updating report status:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error updating report status';
      alert(errorMessage);
    }
  };

  const getStatusBadge = (status) => {
    const statusInfo = statusOptions.find(opt => opt.value === status) || 
                      { label: status, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.color}`}>
        {statusInfo.label}
      </span>
    );
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A8D84] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0C2B2C]">Rescue Reports</h2>
          
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search reports..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1A8D84] focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    fetchReports();
                  }
                }}
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1A8D84] focus:ring-offset-2"
            >
              <FunnelIcon className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
        
        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white p-4 rounded-lg shadow-md mb-6 border border-gray-200">
            <h3 className="font-medium text-gray-700 mb-3">Filter Reports</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                <select
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#1A8D84] focus:ring focus:ring-[#1A8D84] focus:ring-opacity-50"
                  value={filters.type}
                  onChange={(e) => {
                    setFilters(prev => ({...prev, type: e.target.value}));
                  }}
                >
                  <option value="all">All Types</option>
                  <option value="lost">Lost Pets</option>
                  <option value="found">Found Pets</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#1A8D84] focus:ring focus:ring-[#1A8D84] focus:ring-opacity-50"
                  value={filters.status}
                  onChange={(e) => {
                    setFilters(prev => ({...prev, status: e.target.value}));
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
                <select
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#1A8D84] focus:ring focus:ring-[#1A8D84] focus:ring-opacity-50"
                  value={filters.dateRange}
                  onChange={(e) => {
                    setFilters(prev => ({...prev, dateRange: e.target.value}));
                  }}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Showing <span className="font-medium">{filteredReports.length}</span> {filteredReports.length === 1 ? 'report' : 'reports'}
          {searchTerm && ` matching "${searchTerm}"`}
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report, index) => (
          <div key={getReportId(report) || `report-${index}`} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow flex flex-col h-full relative">
            {/* Lost/Found Tag */}
            <div className="absolute top-0 left-0 w-full">
              <div className="relative w-full h-8 overflow-hidden">
                <div className={`absolute top-0 left-0 px-4 py-1.5 text-xs font-semibold text-white shadow-md ${
                  (report.report_type || '').toLowerCase().includes('lost')
                    ? 'bg-amber-500'
                    : 'bg-blue-500'
                }`}>
                  {report.report_type || 'Found'}
                </div>
              </div>
            </div>
            
            {/* Pet Image */}
            <div className="w-full h-48 bg-gray-100 overflow-hidden">
              {report.image_url || report.petImage ? ( 
                <img
                  src={report.image_url || report.petImage}
                  alt={report.petName || 'Reported Pet'}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/no-image-placeholder.svg';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-xl font-semibold text-[#0C2B2C] mb-1">
                    {report.title || 'Rescue Report'}
                  </h3>
                  {report.petName && (
                    <p className="text-[#4A5562] text-sm">
                      <span className="font-medium">Pet:</span> {report.petName}
                      {report.petBreed && ` (${report.petBreed})`}
                    </p>
                  )}
                </div>
                {getStatusBadge(report.status || 'pending')}
              </div>

              <div className="space-y-2 text-sm text-[#4A5562] mb-4">
                <p>
                  <span className="font-medium">Reported by:</span> {report.reporter_name || report.contact_name || 'Anonymous'}
                </p>
                <p>
                  <span className="font-medium">Date:</span> {report.report_date || report.createdAt ? new Date(report.report_date || report.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }) : 'Not available'}
                </p>
                {report.updatedAt && report.updatedAt !== report.createdAt && (
                  <p className="text-xs text-gray-500 italic">
                    Updated: {report.updatedAt ? new Date(report.updatedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'N/A'}
                  </p>
                )}
              </div>

              <div className="mb-4">
                <h4 className="font-medium text-[#0C2B2C] mb-1">Description:</h4>
                <p className="text-[#4A5562] text-sm line-clamp-3">
                  {report.description || report.message || 'No description provided.'}
                </p>
              </div>

              <div className="mt-auto pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Status:</span> {report.status || 'pending'}
                    </p>
                    {report.notes && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                        {report.notes}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentReport(report);
                      setIsViewModalOpen(true);
                    }}
                    className="px-3 py-1.5 bg-[#1A8D84] text-white text-sm rounded-lg hover:bg-[#15766E] transition-colors flex items-center"
                  >
                    <EyeIcon className="h-3.5 w-3.5 mr-1.5" />
                    View More
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {filteredReports.length === 0 && (
          <div className="text-center py-12 text-[#4A5562] bg-white rounded-2xl shadow-lg">
            No rescue reports found.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && currentReport && (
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
                  onClick={handleDeleteReport}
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

      {/* View Report Modal */}
      {isViewModalOpen && currentReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-[#0C2B2C]">
                  {currentReport.title || 'Pet Report Details'}
                </h3>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-100 rounded-lg overflow-auto flex items-center justify-center p-4">
                  {currentReport.image_url || currentReport.petImage ? (
                    <div className="flex items-center justify-center w-full h-full">
                      <img
                        src={currentReport.image_url || currentReport.petImage}
                        alt={currentReport.petName || 'Reported Pet'}
                        className="max-w-full max-h-96 object-contain"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/no-image-placeholder.svg';
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-64 flex items-center justify-center text-gray-300">
                      <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                
                <div>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-[#0C2B2C]">Pet Information</h4>
                      <div className="mt-2 space-y-2 text-sm text-gray-700">
                        {currentReport.details && (
                          <p>
                            <span className="font-medium">Additional Details:</span> {currentReport.details}
                          </p>
                        )}
                        <p><span className="font-medium">Type:</span> {currentReport.species || currentReport.pet_type || currentReport.report_type || 'N/A'}</p>
                        <p><span className="font-medium">Breed:</span> {currentReport.breed || currentReport.pet_breed || 'Not specified'}</p>
                        <p><span className="font-medium">Color:</span> {currentReport.color || 'Not specified'}</p>
                        <p><span className="font-medium">Age:</span> {currentReport.age ? `${currentReport.age} ${currentReport.age_unit || ''}`.trim() : 'Not specified'}</p>
                        <p><span className="font-medium">Gender:</span> {currentReport.gender || 'Not specified'}</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-lg font-semibold text-[#0C2B2C] mt-4">Report Details</h4>
                      <div className="mt-2 space-y-2 text-sm text-gray-700">
                        <p><span className="font-medium">Report Type:</span> {currentReport.report_type || 'N/A'}</p>
                        <p><span className="font-medium">Status:</span> {getStatusBadge(currentReport.status || 'pending')}</p>
                        <p><span className="font-medium">Reported by:</span> {currentReport.contact_name || currentReport.reporter_name || 'Anonymous'}</p>
                        <p><span className="font-medium">Report Date:</span> {currentReport.report_date ? new Date(currentReport.report_date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : currentReport.createdAt ? new Date(currentReport.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : 'Not available'}</p>
                        {currentReport.location && (
                          <p><span className="font-medium">Location:</span> {currentReport.location}</p>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-lg font-semibold text-[#0C2B2C] mt-4">Description</h4>
                      <p className="mt-2 text-sm text-gray-700 whitespace-pre-line">
                        {currentReport.description || currentReport.message || 'No description provided.'}
                      </p>
                    </div>
                    
                    {currentReport.notes && (
                      <div>
                        <h4 className="text-lg font-semibold text-[#0C2B2C] mt-4">Admin Notes</h4>
                        <p className="mt-2 text-sm text-gray-700">
                          {currentReport.notes}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => {
                          setIsViewModalOpen(false);
                          openDeleteModal(currentReport);
                        }}
                        className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-800 flex items-center"
                      >
                        <TrashIcon className="h-4 w-4 mr-1.5" />
                        Delete Report
                      </button>
                      
                      <div className="space-x-3">
                        <button
                          onClick={() => {
                            setStatus('rejected');
                            setNotes('');
                            setIsViewModalOpen(false);
                            openStatusModal(currentReport);
                          }}
                          className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => {
                            setStatus('approved');
                            setNotes('');
                            setIsViewModalOpen(false);
                            openStatusModal(currentReport);
                          }}
                          className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Status Update Modal */}
      {isModalOpen && currentReport && (
        <div key={`modal-${getReportId(currentReport) || 'modal'}`} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-[#0C2B2C]">
                  Update Report Status
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={handleStatusUpdate}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A8D84] focus:border-transparent"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows="3"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A8D84] focus:border-transparent"
                    placeholder="Add any additional notes or comments..."
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-[#1A8D84] rounded-lg hover:bg-[#157569] transition flex items-center"
                  >
                    <CheckIcon className="h-4 w-4 mr-2" />
                    Update Status
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RescueReports;



