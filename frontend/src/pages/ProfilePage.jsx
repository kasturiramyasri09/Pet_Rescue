import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCurrentUserProfile, updateUserProfile, changePassword, deleteUserAccount } from '../api/userAPI';
import ConfirmModal from '../components/admin/ConfirmModal';

const ProfilePage = () => {
  const { logout, user: authUser, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    address: '',
    pincode: '',
  });
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [status, setStatus] = useState({ message: '', type: '' });
  const [deleteModal, setDeleteModal] = useState({ open: false, password: '' });

  // Seed UI with locally stored profile immediately, then refresh from API.
  useEffect(() => {
    if (authUser) {
      setProfile(authUser);
      setProfileForm({
        name: authUser.name || '',
        email: authUser.email || '',
        phone: authUser.phone || '',
        age: authUser.age || '',
        address: authUser.address || '',
        pincode: authUser.pincode || '',
      });
      setLoading(false);
    }
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser]);

  const fetchProfile = async () => {
    try {
      const data = await getCurrentUserProfile();
      const userData = data.user || data || {};
      setProfile(userData);
      setProfileForm({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        age: userData.age || '',
        address: userData.address || '',
        pincode: userData.pincode || '',
      });
      // Keep AuthContext/localStorage in sync so login details always match profile
      updateProfile(userData);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setStatus({ message: error.message || 'Error fetching profile', type: 'error' });
      // Fallback to stored auth user if available to avoid blank UI
      if (authUser) {
        setProfile(authUser);
        setProfileForm({
          name: authUser.name || '',
          email: authUser.email || '',
          phone: authUser.phone || '',
          age: authUser.age || '',
          address: authUser.address || '',
          pincode: authUser.pincode || '',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const data = await updateUserProfile(profileForm);
      const updatedUser = data.user || { ...profileForm };

      setProfile(updatedUser);
      setProfileForm({
        name: updatedUser.name || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
        age: updatedUser.age || '',
        address: updatedUser.address || '',
        pincode: updatedUser.pincode || '',
      });

      // Persist changes so they appear immediately and after refresh/login
      updateProfile(updatedUser);

      setStatus({ message: 'Profile updated successfully!', type: 'success' });
      setEditing(false);
    } catch (error) {
      setStatus({ message: error.message || 'Error updating profile', type: 'error' });
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setStatus({ message: 'Please fill in all password fields.', type: 'error' });
      return;
    }
    if (passwords.next.length < 8) {
      setStatus({ message: 'New password must be at least 8 characters.', type: 'error' });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setStatus({ message: 'Passwords do not match.', type: 'error' });
      return;
    }
    try {
      await changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });
      setStatus({ message: 'Password updated successfully!', type: 'success' });
      setPasswords({ current: '', next: '', confirm: '' });
    } catch (error) {
      setStatus({ message: error.message || 'Error changing password', type: 'error' });
    }
  };

  const handleDeleteAccount = async () => {
    if (!deleteModal.password) {
      setStatus({ message: 'Please enter your password to confirm account deletion.', type: 'error' });
      return;
    }
    try {
      await deleteUserAccount(deleteModal.password);
      setStatus({ message: 'Account deleted successfully.', type: 'success' });
      setTimeout(() => {
        logout();
        navigate('/');
      }, 2000);
    } catch (error) {
      setStatus({ message: error.message || 'Error deleting account', type: 'error' });
      setDeleteModal({ open: false, password: '' });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A8D84] border-t-transparent"></div>
      </div>
    );
  }

  // Prefer latest profile from API, but fall back to what we stored at login
  const persisted = { ...(authUser || {}), ...(profile || {}) };

  return (
    <div className="pt-24 pb-16 px-4 bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF] min-h-screen">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="rounded-[32px] bg-white/90 p-8 shadow-[0_30px_60px_rgba(12,91,85,0.12)] backdrop-blur login-fade">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-[#1A8D84]">Profile</p>
              <h1 className="text-4xl font-semibold text-[#0C2B2C]">Guardian Dashboard</h1>
              <p className="mt-2 text-[#4A5562]">Update details, track requests, and manage your secure account.</p>
            </div>
            <button
              onClick={logout}
              className="self-start rounded-2xl border border-[#F4C7C0] bg-white px-5 py-2 text-sm font-semibold text-[#D96E8A] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FFF0F4]"
            >
              Logout
            </button>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E6ECEB] bg-[#F5FBF9] p-6">
              <div className="flex justify-between items-start mb-4">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7B8A92]">User details</p>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="text-sm font-semibold text-[#1A8D84] hover:text-[#15766E]"
                  >
                    Edit
                  </button>
                )}
              </div>
              {editing ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#7B8A92] mb-1">Full name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full rounded-xl border border-[#E3E7E6] px-3 py-2 text-[#0C2B2C] focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#7B8A92] mb-1">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full rounded-xl border border-[#E3E7E6] px-3 py-2 text-[#0C2B2C] focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#7B8A92] mb-1">Phone</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full rounded-xl border border-[#E3E7E6] px-3 py-2 text-[#0C2B2C] focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#7B8A92] mb-1">Age</label>
                    <input
                      type="number"
                      value={profileForm.age}
                      onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                      className="w-full rounded-xl border border-[#E3E7E6] px-3 py-2 text-[#0C2B2C] focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#7B8A92] mb-1">Address</label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      className="w-full rounded-xl border border-[#E3E7E6] px-3 py-2 text-[#0C2B2C] focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#7B8A92] mb-1">Pincode</label>
                    <input
                      type="text"
                      value={profileForm.pincode}
                      onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                      className="w-full rounded-xl border border-[#E3E7E6] px-3 py-2 text-[#0C2B2C] focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-[#1A8D84] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15766E]"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        fetchProfile();
                      }}
                      className="flex-1 rounded-xl border border-[#E3E7E6] px-4 py-2 text-sm font-semibold text-[#4A5562] hover:bg-[#F5FBF9]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4 space-y-3 text-[#0C2B2C]">
                  <div>
                    <p className="text-xs text-[#7B8A92]">Full name</p>
                    <p className="text-lg font-semibold">{persisted.name || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7B8A92]">Email</p>
                    <p className="text-lg font-semibold">{persisted.email || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7B8A92]">Phone</p>
                    <p className="text-lg font-semibold">{persisted.phone || 'Not provided'}</p>
                  </div>
                  {persisted.age && (
                    <div>
                      <p className="text-xs text-[#7B8A92]">Age</p>
                      <p className="text-lg font-semibold">{persisted.age}</p>
                    </div>
                  )}
                  {persisted.address && (
                    <div>
                      <p className="text-xs text-[#7B8A92]">Address</p>
                      <p className="text-lg font-semibold">{persisted.address}</p>
                    </div>
                  )}
                  {persisted.pincode && (
                    <div>
                      <p className="text-xs text-[#7B8A92]">Pincode</p>
                      <p className="text-lg font-semibold">{persisted.pincode}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-[#E6ECEB] bg-[#FFF8F1] p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#D96E8A]">Account highlights</p>
              <ul className="mt-4 space-y-3 text-sm text-[#4A5562]">
                <li className="flex items-start gap-2">
                  <span role="img" aria-hidden="true">
                    ✅
                  </span>
                  Verified rescue partner
                </li>
                <li className="flex items-start gap-2">
                  <span role="img" aria-hidden="true">
                    📄
                  </span>
                  Digital copies of reports stored securely
                </li>
                <li className="flex items-start gap-2">
                  <span role="img" aria-hidden="true">
                    🛡️
                  </span>
                  Multi-factor verified logins
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <form
            onSubmit={handlePassword}
            className="rounded-[32px] border border-[#E6ECEB] bg-white/90 p-6 shadow-[0_20px_40px_rgba(12,43,44,0.08)] backdrop-blur login-slide-up"
          >
            <p className="text-sm uppercase tracking-[0.3em] text-[#1A8D84]">Change Password</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#0C2B2C]">Keep your account secure</h2>
            <div className="mt-6 space-y-4">
              {[
                { id: 'current', label: 'Current password', value: passwords.current },
                { id: 'next', label: 'New password', value: passwords.next },
                { id: 'confirm', label: 'Confirm new password', value: passwords.confirm },
              ].map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor={field.id}>
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type="password"
                    className="mt-2 w-full rounded-2xl border border-[#E3E7E6] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                    value={field.value}
                    onChange={(e) => setPasswords((prev) => ({ ...prev, [field.id]: e.target.value }))}
                    required
                  />
                </div>
              ))}
            </div>
            <button
              type="submit"
              className="mt-6 w-full rounded-2xl bg-[#1A8D84] px-4 py-3 font-semibold text-white shadow-lg shadow-[#1A8D84]/30 transition hover:-translate-y-0.5 hover:bg-[#15766E]"
            >
              Update password
            </button>
            {status.message && (
              <p
                className={`mt-3 rounded-2xl px-4 py-2 text-sm ${
                  status.type === 'error' ? 'bg-[#FEECEC] text-[#B42318]' : 'bg-[#E6F6F2] text-[#0C5B55]'
                }`}
              >
                {status.message}
              </p>
            )}
          </form>

          <div className="rounded-[32px] border border-[#E6ECEB] bg-white/90 p-6 shadow-[0_20px_40px_rgba(12,43,44,0.08)] backdrop-blur login-slide-up">
            <p className="text-sm uppercase tracking-[0.3em] text-[#7B8A92]">Quick actions</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#0C2B2C]">Manage your journey</h2>
            <div className="mt-6 space-y-4">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full rounded-2xl border border-[#E3E7E6] px-4 py-3 text-left font-semibold text-[#0C2B2C] transition hover:-translate-y-0.5 hover:bg-[#F5FBF9]"
              >
                View rescue history
              </button>
              <button
                onClick={() => (window.location.href = 'mailto:support@petrescue.org')}
                className="w-full rounded-2xl border border-[#E3E7E6] px-4 py-3 text-left font-semibold text-[#0C2B2C] transition hover:-translate-y-0.5 hover:bg-[#F5FBF9]"
              >
                Contact support
              </button>
              <button
                onClick={logout}
                className="w-full rounded-2xl border border-[#F4C7C0] px-4 py-3 text-left font-semibold text-[#D96E8A] transition hover:-translate-y-0.5 hover:bg-[#FFF0F4]"
              >
                Logout
              </button>
              <button
                onClick={() => setDeleteModal({ open: true, password: '' })}
                className="w-full rounded-2xl border border-red-300 px-4 py-3 text-left font-semibold text-red-600 transition hover:-translate-y-0.5 hover:bg-red-50"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>

        {status.message && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm ${
              status.type === 'error' ? 'bg-[#FEECEC] text-[#B42318]' : 'bg-[#E6F6F2] text-[#0C5B55]'
            }`}
          >
            {status.message}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, password: '' })}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="Are you sure you want to delete your account? This action cannot be undone. Please enter your password to confirm."
        confirmText="Delete Account"
      >
        <input
          type="password"
          placeholder="Enter your password"
          value={deleteModal.password}
          onChange={(e) => setDeleteModal({ ...deleteModal, password: e.target.value })}
          className="mt-4 w-full rounded-xl border border-[#E3E7E6] px-4 py-2 focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
        />
      </ConfirmModal>
    </div>
  );
};

export default ProfilePage;


