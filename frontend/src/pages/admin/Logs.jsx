import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosConfig';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      console.log('Fetching logs from /api/logs...');
      const response = await axiosInstance.get('/api/logs');
      console.log('Logs API Response:', response);
      
      // Ensure we always have an array, even if the response structure is unexpected
      let logsData = [];
      
      if (response.data) {
        console.log('Response data:', response.data);
        
        // Check for different response structures
        if (Array.isArray(response.data)) {
          logsData = response.data;
        } else if (Array.isArray(response.data.logs)) {
          logsData = response.data.logs;
        } else if (Array.isArray(response.data.data)) {
          logsData = response.data.data;
        } else if (response.data.success && Array.isArray(response.data.logs)) {
          logsData = response.data.logs;
        } else if (response.data.success && Array.isArray(response.data.data)) {
          logsData = response.data.data;
        }
      }
      
      console.log('Processed logs data:', logsData);
      setLogs(logsData);
    } catch (error) {
      console.error('Error fetching logs:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        headers: error.response?.headers
      });
      setLogs([]); // Ensure logs is always an array
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A8D84] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#0C2B2C] mb-6">System Logs</h2>
      <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F5FBF9]">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Timestamp</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Action</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">User</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECEB]">
              {Array.isArray(logs) && logs.length > 0 ? (
                logs.map((log, index) => (
                  <tr key={log.id || index}>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        log.action?.toLowerCase() === 'error' ? 'bg-red-100 text-red-800' :
                        log.action?.toLowerCase() === 'warn' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {log.action || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">
                      <div className="flex flex-col">
                        <span className="font-medium">{log.userName || 'System'}</span>
                        {log.userEmail && (
                          <span className="text-xs text-gray-500">{log.userEmail}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">
                      <div className="max-w-md">
                        <div className="whitespace-pre-wrap">
                          {log.details || log.message || 'N/A'}
                        </div>
                        {log.meta && (
                          <details className="mt-1">
                            <summary className="text-xs text-blue-600 cursor-pointer">View details</summary>
                            <pre className="mt-1 p-2 bg-gray-50 rounded text-xs overflow-auto max-h-40">
                              {JSON.stringify(log.meta, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                    {loading ? 'Loading logs...' : 'No logs available'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {logs.length === 0 && (
          <div className="text-center py-12 text-[#4A5562]">No logs found.</div>
        )}
      </div>
    </div>
  );
};

export default Logs;



