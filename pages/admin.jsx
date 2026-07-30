import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({
    totalSignups: 0,
    newSignupsThisWeek: 0,
  });

  const [users, setUsers] = useState([]);
  const [newUsersThisWeek, setNewUsersThisWeek] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simple admin authentication - in production, use proper authentication
      const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';
      if (password === ADMIN_PASSWORD) {
        setAuthenticated(true);
        localStorage.setItem('adminAuthenticated', 'true');
        fetchAdminData();
      } else {
        setError('Incorrect password');
      }
    } catch (err) {
      setError('Error authenticating');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, newUsersRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users'),
        axios.get('/api/admin/new-users-week'),
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
      setNewUsersThisWeek(newUsersRes.data.users || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    }
  };

  const handleExportData = async () => {
    try {
      const response = await axios.get('/api/admin/export-users', {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'users_export.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('adminAuthenticated');
    if (isAuthenticated === 'true') {
      setAuthenticated(true);
      fetchAdminData();
    }
  }, []);

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-wimshare-background via-white to-wimshare-secondary/10 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-wimshare-primary mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Authenticate to access</p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <form onSubmit={handleAdminLogin}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-wimshare-dark mb-2">
                  Admin Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-wimshare-primary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Access Admin Dashboard'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-gray-500 mt-8">
            Created by Kristine Mae Vencio © 2026
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-wimshare-background">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-wimshare-primary">Admin Dashboard</h1>
          <button
            onClick={() => {
              localStorage.removeItem('adminAuthenticated');
              setAuthenticated(false);
            }}
            className="px-4 py-2 text-wimshare-primary border-2 border-wimshare-primary rounded-lg hover:bg-wimshare-primary hover:text-white transition font-semibold"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Signups</p>
            <p className="text-4xl font-bold text-wimshare-primary">{stats.totalSignups}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">New Signups This Week</p>
            <p className="text-4xl font-bold text-wimshare-secondary">{stats.newSignupsThisWeek}</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 bg-white rounded-lg shadow-sm p-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition ${
              activeTab === 'overview'
                ? 'bg-wimshare-primary text-white'
                : 'text-wimshare-dark hover:bg-wimshare-background'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('new-users')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition ${
              activeTab === 'new-users'
                ? 'bg-wimshare-primary text-white'
                : 'text-wimshare-dark hover:bg-wimshare-background'
            }`}
          >
            New Users This Week
          </button>
          <button
            onClick={() => setActiveTab('all-users')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition ${
              activeTab === 'all-users'
                ? 'bg-wimshare-primary text-white'
                : 'text-wimshare-dark hover:bg-wimshare-background'
            }`}
          >
            All Users
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="bg-white rounded-2xl shadow-md p-8">
            <h2 className="text-2xl font-bold text-wimshare-dark mb-6">Platform Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-wimshare-background rounded-lg">
                <h3 className="font-semibold text-wimshare-dark mb-4">Quick Stats</h3>
                <dl className="space-y-3">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Total Users:</dt>
                    <dd className="font-bold text-wimshare-primary">{stats.totalSignups}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Weekly Signups:</dt>
                    <dd className="font-bold text-wimshare-secondary">{stats.newSignupsThisWeek}</dd>
                  </div>
                </dl>
              </div>

              <div className="p-6 bg-wimshare-background rounded-lg flex flex-col gap-4">
                <h3 className="font-semibold text-wimshare-dark">Actions</h3>
                <button
                  onClick={handleExportData}
                  className="w-full bg-wimshare-primary text-white font-semibold py-2 rounded-lg hover:shadow-md transition"
                >
                  Export User Data (CSV)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* New Users This Week Tab */}
        {activeTab === 'new-users' && (
          <div className="bg-white rounded-2xl shadow-md p-8">
            <h2 className="text-2xl font-bold text-wimshare-dark mb-6">
              New Users This Week ({newUsersThisWeek.length})
            </h2>

            {newUsersThisWeek.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-wimshare-secondary/30">
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Country</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Source</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {newUsersThisWeek.map((user) => (
                      <tr key={user.id} className="border-b border-gray-200 hover:bg-wimshare-background transition">
                        <td className="py-3 px-4 text-sm">{user.email}</td>
                        <td className="py-3 px-4 text-sm font-medium text-wimshare-dark">{user.fullName}</td>
                        <td className="py-3 px-4 text-sm">{user.country}</td>
                        <td className="py-3 px-4 text-sm">{user.referrerSource || 'Direct'}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-600 py-8 text-center">No new users this week</p>
            )}
          </div>
        )}

        {/* All Users Tab */}
        {activeTab === 'all-users' && (
          <div className="bg-white rounded-2xl shadow-md p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-wimshare-dark">All Users ({users.length})</h2>
              <button
                onClick={handleExportData}
                className="bg-wimshare-primary text-white px-4 py-2 rounded-lg font-semibold hover:shadow-md transition"
              >
                Export
              </button>
            </div>

            {users.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-wimshare-secondary/30">
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Country</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Source</th>
                      <th className="text-left py-3 px-4 font-semibold text-wimshare-dark">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-200 hover:bg-wimshare-background transition">
                        <td className="py-3 px-4 text-sm">{user.email}</td>
                        <td className="py-3 px-4 text-sm font-medium text-wimshare-dark">{user.fullName}</td>
                        <td className="py-3 px-4 text-sm">{user.country}</td>
                        <td className="py-3 px-4 text-sm">{user.referrerSource || 'Direct'}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-600 py-8 text-center">No users found</p>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 py-6">
        <p className="text-center text-xs text-gray-500">
          Created by Kristine Mae Vencio © 2026
        </p>
      </footer>
    </div>
  );
}
