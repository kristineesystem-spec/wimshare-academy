import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

export default function AdminQuotesPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ text: '', author: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      router.push('/admin');
      return;
    }
    fetchQuotes();
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('adminToken')}` });

  const fetchQuotes = async () => {
    try {
      const res = await axios.get('/api/quotes', { headers: authHeaders() });
      setQuotes(res.data.quotes || []);
    } catch (error) {
      console.error('Error fetching quotes:', error);
      if (error.response?.status === 403) router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.text.trim()) return;
    setSaving(true);
    try {
      await axios.post('/api/quotes', form, { headers: authHeaders() });
      setForm({ text: '', author: '' });
      fetchQuotes();
    } catch (error) {
      console.error('Error creating quote:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (quote) => {
    await axios.put(`/api/quotes/${quote.id}`, { active: quote.active ? 0 : 1 }, { headers: authHeaders() });
    fetchQuotes();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this quote?')) return;
    await axios.delete(`/api/quotes/${id}`, { headers: authHeaders() });
    fetchQuotes();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-whimshare-dark mb-6">Motivational Quotes</h1>

      <form onSubmit={handleCreate} className="bg-whimshare-surface rounded-2xl shadow-md p-6 border border-whimshare-border mb-8 space-y-3">
        <textarea
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          placeholder="Quote text..."
          className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
          rows={2}
          required
        />
        <input
          type="text"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          placeholder="Author (optional)"
          className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-whimshare-primary text-white px-5 py-2 rounded-lg font-semibold hover:shadow-md transition disabled:opacity-50"
        >
          {saving ? 'Adding...' : 'Add Quote'}
        </button>
      </form>

      <div className="space-y-3">
        {quotes.map((q) => (
          <div key={q.id} className="bg-whimshare-surface rounded-xl shadow-sm p-5 border border-whimshare-border flex items-start justify-between gap-4">
            <div>
              <p className="text-whimshare-dark italic">"{q.text}"</p>
              {q.author && <p className="text-whimshare-muted text-sm mt-1">— {q.author}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => handleToggleActive(q)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${q.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}
              >
                {q.active ? 'Active' : 'Inactive'}
              </button>
              <button onClick={() => handleDelete(q.id)} className="text-xs text-red-500 hover:underline">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
