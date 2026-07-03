import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

const ReportsDashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('pending');
  const navigate = useNavigate();

  useEffect(() => {
    fetchReports();
  }, [selectedStatus]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reports/admin?status=${selectedStatus}`);
      setReports(response.data.reports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (reportId, status, notes = '') => {
    try {
      await api.patch(`/reports/${reportId}/status`, { status, admin_notes: notes });
      toast.success(`Report ${status} successfully`);
      fetchReports();
    } catch (error) {
      console.error('Error updating report status:', error);
      toast.error('Failed to update report status');
    }
  };

  const handleReject = (reportId) => {
    const notes = prompt('Please provide a reason for rejection:');
    if (notes !== null) {
      handleStatusUpdate(reportId, 'rejected', notes);
    }
  };

  const renderReportCard = (report) => (
    <div key={report.report_id} className="bg-white rounded-lg shadow-md overflow-hidden mb-4">
      <div className="flex flex-col md:flex-row">
        {/* Pet Image */}
        <div className="w-full md:w-32 h-32 flex-shrink-0 bg-gray-100">
          {report.image_url ? (
            <img
              src={report.image_url.startsWith('http') 
                ? report.image_url 
                : `${process.env.REACT_APP_API_URL || ''}${report.image_url}`}
              alt={report.pet_name || 'Pet'}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/no-image-placeholder.svg';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
        
        {/* Report Details */}
        <div className="flex-1 p-4">
          <div className="flex flex-col md:flex-row justify-between">
            <div className="mb-4 md:mb-0">
              <h3 className="text-lg font-semibold text-teal-700">{report.title}</h3>
              <p className="text-gray-600">
                <span className="font-medium">Pet:</span> {report.pet_name || 'Unnamed ' + (report.species || 'pet')}
                {report.breed && ` · ${report.breed}`}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Type:</span> {report.report_type}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Status:</span>{' '}
                <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                  report.status === 'approved' ? 'bg-green-100 text-green-800' :
                  report.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {report.status}
                </span>
              </p>
              <p className="text-gray-600 text-sm">
                <span className="font-medium">Reported on:</span> {new Date(report.created_at).toLocaleString()}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => navigate(`/admin/reports/${report.report_id}`)}
                className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 whitespace-nowrap"
              >
                View Details
              </button>
              {report.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate(report.report_id, 'approved')}
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 whitespace-nowrap"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(report.report_id)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 whitespace-nowrap"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Reports Dashboard</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedStatus('pending')}
            className={`px-4 py-2 rounded ${
              selectedStatus === 'pending' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setSelectedStatus('approved')}
            className={`px-4 py-2 rounded ${
              selectedStatus === 'approved' 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setSelectedStatus('rejected')}
            className={`px-4 py-2 rounded ${
              selectedStatus === 'rejected' 
                ? 'bg-red-500 text-white' 
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : reports.length > 0 ? (
        <div className="grid gap-4">
          {reports.map(renderReportCard)}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500">No {selectedStatus} reports found.</p>
        </div>
      )}
    </div>
  );
};

export default ReportsDashboard;
