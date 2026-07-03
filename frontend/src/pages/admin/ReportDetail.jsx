import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

const ReportDetail = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reports/${reportId}`);
      setReport(response.data.data);
      setRejectionReason(response.data.data.admin_notes || '');
    } catch (error) {
      console.error('Error fetching report:', error);
      toast.error('Failed to load report details');
      navigate('/admin/reports');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (status) => {
    try {
      setUpdating(true);
      const data = { status };
      if (status === 'rejected') {
        data.admin_notes = rejectionReason;
      }
      
      await api.patch(`/reports/${reportId}/status`, data);
      toast.success(`Report ${status} successfully`);
      fetchReport();
    } catch (error) {
      console.error('Error updating report status:', error);
      toast.error('Failed to update report status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Report not found.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/reports')}
          className="flex items-center text-blue-500 hover:text-blue-700 mb-4"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Reports
        </button>
        
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">{report.title}</h1>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              report.status === 'approved' ? 'bg-green-100 text-green-800' :
              report.status === 'rejected' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {report.status}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-semibold mb-4">Report Details</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Type:</span> {report.report_type}</p>
              <p><span className="font-medium">Reported on:</span> {new Date(report.created_at).toLocaleString()}</p>
              <p><span className="font-medium">Status updated:</span> {report.status_updated_at ? new Date(report.status_updated_at).toLocaleString() : 'N/A'}</p>
              <p><span className="font-medium">Location:</span> {report.location}</p>
              <p><span className="font-medium">Report Date:</span> {new Date(report.report_date).toLocaleDateString()}</p>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4">Pet Details</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Name:</span> {report.pet_name || 'Not specified'}</p>
              <p><span className="font-medium">Species:</span> {report.species || 'Not specified'}</p>
              <p><span className="font-medium">Breed:</span> {report.breed || 'Not specified'}</p>
              <p><span className="font-medium">Age:</span> {report.age || 'Not specified'}</p>
              <p><span className="font-medium">Color:</span> {report.color || 'Not specified'}</p>
              <p><span className="font-medium">Gender:</span> {report.gender || 'Not specified'}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Description</h2>
          <p className="text-gray-700">{report.description || 'No description provided.'}</p>
        </div>

        {report.image_url && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">Pet Image</h2>
            <img 
              src={report.image_url} 
              alt={report.pet_name || 'Reported pet'} 
              className="max-w-full h-auto rounded-lg shadow-md"
            />
          </div>
        )}

        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="font-medium">Contact Name:</p>
              <p>{report.contact_name}</p>
            </div>
            <div>
              <p className="font-medium">Phone:</p>
              <p>{report.contact_phone}</p>
            </div>
            <div>
              <p className="font-medium">Email:</p>
              <p>{report.contact_email || 'N/A'}</p>
            </div>
          </div>
        </div>

        {report.status === 'rejected' && report.admin_notes && (
          <div className="mt-6 p-4 bg-red-50 rounded-lg">
            <h2 className="text-lg font-semibold text-red-800 mb-2">Rejection Reason</h2>
            <p className="text-red-700">{report.admin_notes}</p>
          </div>
        )}
      </div>

      {report.status === 'pending' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Admin Actions</h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700 mb-1">
                Rejection Reason (if rejecting):
              </label>
              <textarea
                id="rejectionReason"
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejection..."
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => handleStatusUpdate('rejected')}
                disabled={updating}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50 flex items-center"
              >
                {updating ? 'Rejecting...' : 'Reject Report'}
              </button>
              <button
                onClick={() => handleStatusUpdate('approved')}
                disabled={updating}
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 flex items-center"
              >
                {updating ? 'Approving...' : 'Approve Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportDetail;
