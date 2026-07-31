import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

export default function AdminCrmPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      router.push('/admin');
      return;
    }
    fetchUsers();
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('adminToken')}` });

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/admin/users', { headers: authHeaders() });
      setUsers(res.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      if (error.response?.status === 401) router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    const response = await axios.get('/api/admin/export-users', { responseType: 'blob', headers: authHeaders() });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'users_export.csv');
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  };

  const countries = useMemo(() => [...new Set(users.map((u) => u.country).filter(Boolean))].sort(), [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        !search ||
        u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase());
      const matchesCountry = !countryFilter || u.country === countryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && !u.deletedAt) ||
        (statusFilter === 'deleted' && !!u.deletedAt);
      return matchesSearch && matchesCountry && matchesStatus;
    });
  }, [users, search, countryFilter, statusFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h1 className="text-2xl font-bold text-whimshare-dark">User CRM ({filteredUsers.length})</h1>
        <button
          onClick={handleExportData}
          className="bg-whimshare-primary text-white px-4 py-2 rounded-lg font-semibold hover:shadow-md transition"
        >
          Export CSV
        </button>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition flex-1 min-w-[200px]"
        />
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="deleted">Deleted</option>
        </select>
      </div>

      <div className="bg-whimshare-surface rounded-2xl shadow-md border border-whimshare-border overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-whimshare-border">
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Email</th>
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Country</th>
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Phone</th>
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Signup Date</th>
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Last Login</th>
              <th className="text-left py-3 px-4 font-semibold text-whimshare-dark text-sm">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr
                key={u.id}
                onClick={() => setSelectedUser(u)}
                className="border-b border-whimshare-border hover:bg-whimshare-background transition cursor-pointer"
              >
                <td className="py-3 px-4 text-sm font-medium text-whimshare-dark">{u.fullName}</td>
                <td className="py-3 px-4 text-sm text-whimshare-muted">{u.email}</td>
                <td className="py-3 px-4 text-sm text-whimshare-muted">{u.country}</td>
                <td className="py-3 px-4 text-sm text-whimshare-muted">{u.phoneNumber || '—'}</td>
                <td className="py-3 px-4 text-sm text-whimshare-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="py-3 px-4 text-sm text-whimshare-muted">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}
                </td>
                <td className="py-3 px-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.deletedAt ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {u.deletedAt ? 'Deleted' : 'Active'}
                  </span>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-8 text-whimshare-muted">No users match your filters</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" onClick={() => setSelectedUser(null)}>
          <div className="bg-whimshare-surface rounded-2xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-whimshare-dark mb-4">{selectedUser.fullName}</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-whimshare-muted">Email:</dt><dd className="text-whimshare-dark">{selectedUser.email}</dd></div>
              <div className="flex justify-between"><dt className="text-whimshare-muted">Country:</dt><dd className="text-whimshare-dark">{selectedUser.country}</dd></div>
              <div className="flex justify-between"><dt className="text-whimshare-muted">Phone:</dt><dd className="text-whimshare-dark">{selectedUser.phoneNumber || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-whimshare-muted">Signed up:</dt><dd className="text-whimshare-dark">{new Date(selectedUser.createdAt).toLocaleString()}</dd></div>
              <div className="flex justify-between"><dt className="text-whimshare-muted">Last login:</dt><dd className="text-whimshare-dark">{selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleString() : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-whimshare-muted">Referrer:</dt><dd className="text-whimshare-dark">{selectedUser.referrerSource || 'Direct'}</dd></div>
              {selectedUser.deletedAt && (
                <div className="flex justify-between"><dt className="text-whimshare-muted">Deletion reason:</dt><dd className="text-whimshare-dark">{selectedUser.deletionReason || '—'}</dd></div>
              )}
            </dl>
            <button
              onClick={() => setSelectedUser(null)}
              className="mt-6 w-full bg-whimshare-primary text-white py-2 rounded-lg font-semibold hover:shadow-md transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
