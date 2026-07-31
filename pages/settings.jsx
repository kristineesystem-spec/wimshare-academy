import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { useTheme, THEMES } from '../contexts/ThemeContext';
import { COUNTRIES } from '../lib/countries';

export default function SettingsPage() {
  const router = useRouter();
  const { themeName, darkMode, setTheme, toggleDarkMode, hydrateFromUser } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [profileForm, setProfileForm] = useState({ fullName: '', nickname: '', phoneNumber: '', country: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [deleteForm, setDeleteForm] = useState({ password: '', reason: '' });

  const profilePhotoInput = useRef(null);
  const coverPhotoInput = useRef(null);
  const backgroundInput = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/users/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const fetchedUser = response.data.user;
      setUser(fetchedUser);
      setProfileForm({
        fullName: fetchedUser.fullName || '',
        nickname: fetchedUser.nickname || '',
        phoneNumber: fetchedUser.phoneNumber || '',
        country: fetchedUser.country || '',
      });
      hydrateFromUser(fetchedUser);
    } catch (err) {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

  const flashSuccess = (message) => {
    setSuccess(message);
    setError('');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await axios.put('/api/users/profile', profileForm, { headers: authHeaders() });
      setUser(response.data.user);
      flashSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (target, file) => {
    if (!file) return;
    setSaving(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('target', target);
      formData.append('file', file);
      const response = await axios.post('/api/users/upload-photo', formData, {
        headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' },
      });
      setUser((prev) => ({ ...prev, [target]: response.data.url }));
      flashSuccess('Image updated!');
    } catch (err) {
      setError(err.response?.data?.message || 'Error uploading image');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        setError('Passwords do not match');
        setSaving(false);
        return;
      }
      if (passwordForm.newPassword.length < 8) {
        setError('Password must be at least 8 characters');
        setSaving(false);
        return;
      }
      await axios.post('/api/users/change-password', passwordForm, { headers: authHeaders() });
      flashSuccess('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Error changing password');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!confirm('This will permanently deactivate your account. Are you sure?')) return;
    setSaving(true);
    setError('');
    try {
      await axios.post('/api/users/delete-account', deleteForm, { headers: authHeaders() });
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      router.push('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting account');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <h1 className="text-3xl font-bold text-whimshare-dark mb-6">Settings</h1>

      <div className="flex gap-2 mb-8 bg-whimshare-surface rounded-lg shadow-sm p-2 border border-whimshare-border overflow-x-auto">
        {['profile', 'appearance', 'account'].map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setError(''); setSuccess(''); }}
            className={`flex-1 min-w-[100px] py-3 px-4 rounded-lg font-semibold transition capitalize ${
              activeTab === tab
                ? 'bg-whimshare-primary text-white'
                : 'text-whimshare-dark hover:bg-whimshare-background'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>
      )}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">{success}</div>
      )}

      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
            <h2 className="text-xl font-bold text-whimshare-dark mb-6">Photos</h2>
            <div className="flex flex-col sm:flex-row gap-8">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-whimshare-primary flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">
                  {user?.profilePhoto ? (
                    <img src={user.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    user?.fullName?.charAt(0) || 'U'
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => profilePhotoInput.current?.click()}
                  className="text-sm text-whimshare-primary font-semibold hover:underline"
                >
                  Change photo
                </button>
                <input
                  ref={profilePhotoInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('profilePhoto', e.target.files[0])}
                />
              </div>

              <div className="flex-1">
                <p className="text-sm font-medium text-whimshare-dark mb-2">Dashboard Cover Photo</p>
                <div
                  className="h-24 rounded-xl bg-gradient-to-br from-whimshare-primary to-whimshare-secondary bg-cover bg-center mb-2"
                  style={{ backgroundImage: user?.coverPhoto ? `url(${user.coverPhoto})` : undefined }}
                />
                <button
                  type="button"
                  onClick={() => coverPhotoInput.current?.click()}
                  className="text-sm text-whimshare-primary font-semibold hover:underline"
                >
                  Change cover photo
                </button>
                <input
                  ref={coverPhotoInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('coverPhoto', e.target.files[0])}
                />
              </div>
            </div>
          </div>

          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
            <h2 className="text-xl font-bold text-whimshare-dark mb-6">Personal Info</h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-whimshare-dark mb-2">Full Name</label>
                <input
                  type="text"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-whimshare-dark mb-2">Nickname</label>
                <input
                  type="text"
                  value={profileForm.nickname}
                  onChange={(e) => setProfileForm({ ...profileForm, nickname: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                  placeholder="What should we call you?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-whimshare-dark mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={profileForm.phoneNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-whimshare-dark mb-2">Country</label>
                <select
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                >
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-whimshare-primary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'appearance' && (
        <div className="space-y-6">
          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
            <h2 className="text-xl font-bold text-whimshare-dark mb-6">Theme</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {THEMES.map((theme) => (
                <button
                  key={theme.key}
                  onClick={() => setTheme(theme.key)}
                  className={`p-4 rounded-xl border-2 transition text-left ${
                    themeName === theme.key ? 'border-whimshare-primary' : 'border-whimshare-border'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full mb-2" style={{ backgroundColor: theme.swatch }} />
                  <p className="text-sm font-semibold text-whimshare-dark">{theme.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-whimshare-dark">Dark Mode</h2>
              <p className="text-whimshare-muted text-sm mt-1">Switch between light and dark backgrounds</p>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`w-14 h-8 rounded-full transition relative ${darkMode ? 'bg-whimshare-primary' : 'bg-whimshare-border'}`}
            >
              <span
                className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  darkMode ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
            <h2 className="text-xl font-bold text-whimshare-dark mb-2">Custom Dashboard Background</h2>
            <p className="text-whimshare-muted text-sm mb-4">Upload an image to personalize your dashboard cover area.</p>
            <div
              className="h-24 rounded-xl bg-whimshare-background bg-cover bg-center mb-3 border border-whimshare-border"
              style={{ backgroundImage: user?.background ? `url(${user.background})` : undefined }}
            />
            <button
              type="button"
              onClick={() => backgroundInput.current?.click()}
              className="text-sm text-whimshare-primary font-semibold hover:underline"
            >
              Upload background
            </button>
            <input
              ref={backgroundInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageUpload('background', e.target.files[0])}
            />
          </div>
        </div>
      )}

      {activeTab === 'account' && (
        <div className="space-y-6">
          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
            <h2 className="text-xl font-bold text-whimshare-dark mb-6">Change Password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <input
                type="password"
                placeholder="Current password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                required
              />
              <input
                type="password"
                placeholder="New password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                required
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                required
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-whimshare-primary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
            <h2 className="text-xl font-bold text-whimshare-dark mb-4">Account Info</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-whimshare-muted">Email:</dt>
                <dd className="font-medium text-whimshare-dark">{user?.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-whimshare-muted">Member Since:</dt>
                <dd className="font-medium text-whimshare-dark">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border-2 border-red-200">
            <h2 className="text-xl font-bold text-red-600 mb-2">Delete Account</h2>
            <p className="text-whimshare-muted text-sm mb-4">This deactivates your account. This action cannot be undone by you.</p>
            <form onSubmit={handleDeleteAccount} className="space-y-4">
              <input
                type="password"
                placeholder="Confirm your password"
                value={deleteForm.password}
                onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-red-400 transition"
                required
              />
              <textarea
                placeholder="Tell us why you're leaving (optional)"
                value={deleteForm.reason}
                onChange={(e) => setDeleteForm({ ...deleteForm, reason: e.target.value })}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-red-400 transition"
                rows={2}
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-red-600 text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                Delete My Account
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
