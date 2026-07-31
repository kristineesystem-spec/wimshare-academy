import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

export default function PublicBadgesPage() {
  const router = useRouter();
  const { userId } = router.query;
  const [user, setUser] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!userId) return;
    axios
      .get(`/api/badges/${userId}`)
      .then((res) => {
        setUser(res.data.user);
        setBadges(res.data.badges || []);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <p className="text-whimshare-muted text-lg">This badge page doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-whimshare-background py-12 px-4">
      <div className="max-w-3xl mx-auto text-center mb-10">
        <h1 className="text-4xl font-bold text-whimshare-primary mb-2">Whimshare Academy</h1>
        <p className="text-xl text-whimshare-dark font-semibold">
          {user?.nickname || user?.fullName}'s Badge Collection
        </p>
      </div>

      <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {badges.length === 0 ? (
          <p className="col-span-full text-center text-whimshare-muted">No badges earned yet.</p>
        ) : (
          badges.map((badge) => (
            <div key={badge.key} className="bg-whimshare-surface border border-whimshare-primary rounded-xl p-6 text-center">
              <div className="text-5xl mb-3">{badge.icon}</div>
              <h3 className="font-bold text-whimshare-dark mb-1">{badge.name}</h3>
              <p className="text-whimshare-muted text-sm mb-2">{badge.description}</p>
              <p className="text-xs text-whimshare-primary font-semibold">
                Earned {new Date(badge.earnedAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>

      <p className="text-center text-xs text-whimshare-muted mt-12">Created by Kristine Mae Vencio © 2026</p>
    </div>
  );
}
