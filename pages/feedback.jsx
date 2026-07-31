import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';

export default function FeedbackPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [leavingReason, setLeavingReason] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    axios
      .get('/api/users/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setUser(res.data.user))
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Please select a rating');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/feedback',
        { rating, comment, leavingReason, contactEmail },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting feedback');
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
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-bold text-whimshare-dark mb-2">Share Your Feedback</h1>
        <p className="text-whimshare-muted mb-8">We'd love to hear how your learning experience has been.</p>

        {submitted ? (
          <div className="bg-whimshare-surface border-2 border-whimshare-primary rounded-2xl p-8 text-center">
            <p className="text-2xl mb-2">🎁</p>
            <h2 className="text-xl font-bold text-whimshare-dark mb-2">Thanks for your feedback!</h2>
            <p className="text-whimshare-muted">
              Here's a free resource for you: check your dashboard for a bonus mini-course access, on us.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-whimshare-surface rounded-2xl shadow-md p-8 border border-whimshare-border space-y-6">
            <div>
              <label className="block text-sm font-medium text-whimshare-dark mb-2">
                How would you rate your experience?
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl transition ${star <= rating ? 'text-whimshare-primary' : 'text-whimshare-border'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-whimshare-dark mb-2">What could we improve?</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-whimshare-dark mb-2">
                Are you considering leaving? Why? <span className="text-whimshare-muted font-normal">(optional)</span>
              </label>
              <textarea
                value={leavingReason}
                onChange={(e) => setLeavingReason(e.target.value)}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
                rows={2}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-whimshare-dark mb-2">
                Email for follow-up <span className="text-whimshare-muted font-normal">(optional)</span>
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-whimshare-primary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
            >
              {saving ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
