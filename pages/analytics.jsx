import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';

function lastSevenDays() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [badges, setBadges] = useState([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    setShowLeaderboard(localStorage.getItem('showLeaderboard') === 'true');
    fetchAll();
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

  const fetchAll = async () => {
    try {
      const [userRes, analyticsRes] = await Promise.all([
        axios.get('/api/users/profile', { headers: authHeaders() }),
        axios.get('/api/analytics', { headers: authHeaders() }),
      ]);
      setUser(userRes.data.user);
      setAnalytics(analyticsRes.data.analytics);
      setBadges(analyticsRes.data.badges || []);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleLeaderboard = async () => {
    const next = !showLeaderboard;
    setShowLeaderboard(next);
    localStorage.setItem('showLeaderboard', String(next));
    if (next && leaderboard.length === 0) {
      try {
        const res = await axios.get('/api/leaderboard', { headers: authHeaders() });
        setLeaderboard(res.data.leaderboard || []);
      } catch (error) {
        console.error('Error loading leaderboard:', error);
      }
    }
  };

  const weeklyChart = useMemo(() => {
    if (!analytics) return [];
    const days = lastSevenDays();
    const map = {};
    analytics.weeklyActivity.forEach((row) => {
      map[row.day] = row.total;
    });
    return days.map((day) => ({ day, count: map[day] || 0 }));
  }, [analytics]);

  const maxCount = Math.max(1, ...weeklyChart.map((d) => d.count));

  if (loading || !analytics) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <style jsx global>{`
        @media print {
          aside, header button, .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
        <h1 className="text-3xl font-bold text-whimshare-dark">Progress Analytics</h1>
        <button
          onClick={() => window.print()}
          className="no-print bg-whimshare-primary text-white px-4 py-2 rounded-lg font-semibold hover:shadow-md transition"
        >
          Export as PDF
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Courses Completed', value: analytics.coursesCompleted },
          { label: 'Courses In Progress', value: analytics.coursesInProgress },
          { label: 'Lessons Completed', value: analytics.lessonsCompleted },
          { label: 'Average Completion', value: `${analytics.avgCompletion}%` },
        ].map((stat) => (
          <div key={stat.label} className="bg-whimshare-surface rounded-xl shadow-sm p-5 border border-whimshare-border">
            <p className="text-whimshare-muted text-xs font-semibold mb-1 uppercase tracking-wide">{stat.label}</p>
            <p className="text-2xl font-bold text-whimshare-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-6">
          <h3 className="font-bold text-whimshare-dark mb-4">Weekly Learning Activity</h3>
          <div className="flex items-end justify-between gap-2 h-40">
            {weeklyChart.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-gradient-to-t from-whimshare-primary to-whimshare-secondary rounded-t-md transition-all"
                  style={{ height: `${(d.count / maxCount) * 100}%`, minHeight: d.count ? '6px' : '2px' }}
                  title={`${d.count} lessons`}
                />
                <span className="text-xs text-whimshare-muted">
                  {new Date(d.day).toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-6">
          <h3 className="font-bold text-whimshare-dark mb-4">Skills Mastered</h3>
          {badges.length === 0 ? (
            <p className="text-whimshare-muted text-sm">No badges earned yet — keep learning to unlock some!</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <span key={b.key} className="bg-whimshare-primary/10 text-whimshare-primary text-sm font-semibold px-3 py-1.5 rounded-full">
                  {b.icon} {b.name}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-whimshare-border">
            <h4 className="font-semibold text-whimshare-dark mb-2 text-sm">Areas for Improvement</h4>
            <p className="text-whimshare-muted text-sm">
              {analytics.lowProgressCourses > 0
                ? `You have ${analytics.lowProgressCourses} course${analytics.lowProgressCourses > 1 ? 's' : ''} under 50% progress — consider picking one back up this week.`
                : "You're keeping good pace across your enrolled courses!"}
            </p>
          </div>

          <p className="mt-4 text-sm text-whimshare-muted">
            Estimated hours invested: <span className="font-semibold text-whimshare-dark">{analytics.estimatedHours}h</span>
          </p>
        </div>
      </div>

      <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-6 no-print">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-whimshare-dark">Leaderboard</h3>
          <button
            onClick={toggleLeaderboard}
            className={`w-14 h-8 rounded-full transition relative ${showLeaderboard ? 'bg-whimshare-primary' : 'bg-whimshare-border'}`}
          >
            <span
              className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                showLeaderboard ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        {showLeaderboard && (
          leaderboard.length === 0 ? (
            <p className="text-whimshare-muted text-sm">No learners yet.</p>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry, idx) => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-whimshare-background rounded-lg">
                  <span className="text-whimshare-dark font-medium">
                    #{idx + 1} {entry.nickname || entry.fullName}
                  </span>
                  <span className="text-whimshare-muted text-sm">{entry.points} pts · {entry.streakDays}d streak</span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </DashboardLayout>
  );
}
