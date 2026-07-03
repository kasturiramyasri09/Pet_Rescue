import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { getAllUsersAdmin } from '../../api/userAPI';
import { deleteUser } from '../../api/adminAPI';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null });
  const navigate = useNavigate();

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        throw new Error('Please log in as admin');
      }
      
      const data = await getAllUsersAdmin();
      setUsers(Array.isArray(data) ? data : (data?.users || []));
    } catch (error) {
      console.error('Error in loadUsers:', error);
      setError(error.message || 'Failed to load users');
      
      if (error.response?.status === 401 || error.message?.includes('401')) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // Debug effect to log users data
  useEffect(() => {
    console.log('Users data updated:', users);
    if (users.length > 0) {
      console.log('First user object:', users[0]);
      console.log('Available keys in user object:', Object.keys(users[0]));
    }
  }, [users]);

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async () => {
    if (!deleteModal.user) return;
    
    try {
      console.log('Deleting user:', deleteModal.user);
      
      // Try to get the user ID from all possible properties
      const userId = deleteModal.user.id || 
                    deleteModal.user.user_id || 
                    deleteModal.user._id;
      
      if (!userId) {
        throw new Error('Could not find user ID in user object');
      }

      console.log('User ID to delete:', userId);
      
      await deleteUser(userId);
      setDeleteModal({ open: false, user: null });
      await loadUsers(); // Refresh the users list
    } catch (error) {
      console.error('Error in handleDelete:', {
        error,
        user: deleteModal.user
      });
      alert(error.message || 'Failed to delete user');
    }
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
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={loadUsers}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#0C2B2C] mb-6">Users Management</h2>
      <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F5FBF9]">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Role</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-[#0C2B2C]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECEB]">
              {users.map((user, index) => {
                // Use user.id, user.user_id, or fallback to index if both are undefined
                const userId = user.id || user.user_id || `user-${index}`;
                
                return (
                  <tr key={userId}>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">{user.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">{user.email || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-[#4A5562]">{user.phone || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-[#4A5562] capitalize">{user.role || 'user'}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => {
                          console.log('Delete button clicked for user:', user);
                          setDeleteModal({ 
                            open: true, 
                            user: {
                              ...user,
                              id: userId // Use the same ID we used for the key
                            } 
                          });
                        }}
                        className="rounded-lg bg-[#D96E8A] px-3 py-1 text-xs font-semibold text-white hover:bg-[#c15d76]"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <div className="text-center py-12 text-[#4A5562]">No users found.</div>
        )}
      </div>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, user: null })}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete user ${deleteModal.user?.name || deleteModal.user?.email}? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
};

export default Users;



