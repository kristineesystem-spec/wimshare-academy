import { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

export default function AdminOverviewPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ totalSignups: 0, newSignupsThisWeek: 0 });

  useEffect(() => {
    if (localStorage.getItem('adminToken')) {
      setAuthenticated(true);
      fetchStats();
    }
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('adminToken')}` });

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats', { headers: authHeaders() });
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        setAuthenticated(false);
      }
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/admin/login', { password });
      if (response.data.success) {
        localStorage.setItem('adminToken', response.data.token);
        setAuthenticated(true);
        fetchStats();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect password');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    try {
      const response = await axios.get('/api/admin/export-users', {
        responseType: 'blob',
        headers: authHeaders(),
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

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-whimshare-background via-white to-whimshare-secondary/10 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-whimshare-primary mb-2">Admin Console</h1>
            <p className="text-whimshare-muted">Authenticate to access</p>
          </div>
          <div className="bg-whimshare-surface rounded-2xl shadow-2xl p-8">
            <form onSubmit={handleLogin}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-whimshare-dark mb-2">Admin Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                  placeholder="••••••••"
                  required
                />
              </div>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-whimshare-primary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Access Admin Console'}
              </button>
            </form>
          </div>
          <p className="text-center text-xs text-whimshare-muted mt-8">Created by Kristine Mae Vencio © 2026</p>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-whimshare-surface rounded-xl shadow-md p-6 border border-whimshare-border">
          <p className="text-whimshare-muted text-sm font-semibold mb-2">Total Signups</p>
          <p className="text-4xl font-bold text-whimshare-primary">{stats.totalSignups}</p>
        </div>
        <div className="bg-whimshare-surface rounded-xl shadow-md p-6 border border-whimshare-border">
          <p className="text-whimshare-muted text-sm font-semibold mb-2">New Signups This Week</p>
          <p className="text-4xl font-bold text-whimshare-secondary">{stats.newSignupsThisWeek}</p>
        </div>
      </div>

      <div className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border">
        <h2 className="text-xl font-bold text-whimshare-dark mb-4">Quick Actions</h2>
        <button
          onClick={handleExportData}
          className="bg-whimshare-primary text-white px-6 py-3 rounded-lg font-semibold hover:shadow-md transition"
        >
          Export User Data (CSV)
        </button>
      </div>
    </AdminLayout>
  );
}
