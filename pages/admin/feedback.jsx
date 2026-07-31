import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

export default function AdminFeedbackPage() {
  const router = useRouter();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingFilter, setRatingFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      router.push('/admin');
      return;
    }
    fetchFeedback();
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('adminToken')}` });

  const fetchFeedback = async () => {
    try {
      const res = await axios.get('/api/feedback', { headers: authHeaders() });
      setFeedback(res.data.feedback || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      if (error.response?.status === 403) router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkReviewed = async (id) => {
    await axios.post(`/api/feedback/${id}`, {}, { headers: authHeaders() });
    fetchFeedback();
  };

  const filteredFeedback = useMemo(() => {
    return feedback.filter((f) => {
      const matchesRating = ratingFilter === 'all' || String(f.rating) === ratingFilter;
      const matchesSearch = !search || f.comment?.toLowerCase().includes(search.toLowerCase());
      return matchesRating && matchesSearch;
    });
  }, [feedback, ratingFilter, search]);

  if (loading) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-whimshare-dark mb-6">User Feedback ({filteredFeedback.length})</h1>

      <div className="flex gap-3 mb-6 flex-wrap">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search comments..."
          className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition flex-1 min-w-[200px]"
        />
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
        >
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>{r} stars</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filteredFeedback.map((f) => (
          <div key={f.id} className="bg-whimshare-surface rounded-xl shadow-sm p-5 border border-whimshare-border">
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-whimshare-primary font-bold">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                <span className="text-sm text-whimshare-muted">{f.fullName || 'Anonymous'}</span>
              </div>
              <span className="text-xs text-whimshare-muted">{new Date(f.createdAt).toLocaleDateString()}</span>
            </div>
            {f.comment && <p className="text-whimshare-dark mb-2">{f.comment}</p>}
            {f.leavingReason && (
              <p className="text-sm text-whimshare-muted mb-2">
                <strong>Considering leaving because:</strong> {f.leavingReason}
              </p>
            )}
            {f.contactEmail && <p className="text-sm text-whimshare-muted mb-2">Contact: {f.contactEmail}</p>}
            <div className="flex items-center gap-3">
              {f.reviewed ? (
                <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">Reviewed</span>
              ) : (
                <button
                  onClick={() => handleMarkReviewed(f.id)}
                  className="text-xs font-semibold text-whimshare-primary hover:underline"
                >
                  Mark as reviewed
                </button>
              )}
            </div>
          </div>
        ))}
        {filteredFeedback.length === 0 && (
          <p className="text-center text-whimshare-muted py-8">No feedback matches your filters.</p>
        )}
      </div>
    </AdminLayout>
  );
}
