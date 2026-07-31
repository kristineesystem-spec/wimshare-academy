import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';

export default function BadgesPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [userRes, badgesRes] = await Promise.all([
        axios.get('/api/users/profile', { headers }),
        axios.get('/api/badges', { headers }),
      ]);
      setUser(userRes.data.user);
      setBadges(badgesRes.data.badges || []);
    } catch (error) {
      console.error('Error loading badges:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/badges/${user.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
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
      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
        <h1 className="text-3xl font-bold text-whimshare-dark">My Badges</h1>
        <button
          onClick={handleShare}
          className="bg-whimshare-primary text-white px-4 py-2 rounded-lg font-semibold hover:shadow-md transition"
        >
          {copied ? 'Link copied!' : 'Share my badges'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`bg-whimshare-surface border rounded-xl p-6 text-center transition ${
              badge.earnedAt ? 'border-whimshare-primary' : 'border-whimshare-border opacity-50'
            }`}
          >
            <div className="text-5xl mb-3">{badge.icon}</div>
            <h3 className="font-bold text-whimshare-dark mb-1">{badge.name}</h3>
            <p className="text-whimshare-muted text-sm mb-2">{badge.description}</p>
            {badge.earnedAt ? (
              <p className="text-xs text-whimshare-primary font-semibold">
                Earned {new Date(badge.earnedAt).toLocaleDateString()}
              </p>
            ) : (
              <p className="text-xs text-whimshare-muted">Not yet earned</p>
            )}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
