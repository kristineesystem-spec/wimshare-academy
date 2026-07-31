import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { useTheme } from '../contexts/ThemeContext';

export default function DashboardPage() {
  const router = useRouter();
  const { hydrateFromUser } = useTheme();
  const [user, setUser] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [userRes, enrolledRes, quoteRes] = await Promise.all([
        axios.get('/api/users/profile', { headers }),
        axios.get('/api/courses/enrolled', { headers }),
        axios.get('/api/quotes/current'),
      ]);

      setUser(userRes.data.user);
      hydrateFromUser(userRes.data.user);
      setEnrolledCourses(enrolledRes.data.courses || []);
      setQuote(quoteRes.data.quote);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    if (!search.trim()) return enrolledCourses;
    const term = search.toLowerCase();
    return enrolledCourses.filter(
      (c) => c.title?.toLowerCase().includes(term) || c.description?.toLowerCase().includes(term)
    );
  }, [enrolledCourses, search]);

  const stats = useMemo(() => {
    const totalEnrolled = enrolledCourses.length;
    const avgCompletion = totalEnrolled
      ? Math.round(enrolledCourses.reduce((sum, c) => sum + (c.progress || 0), 0) / totalEnrolled)
      : 0;
    const totalHours = enrolledCourses.reduce(
      (sum, c) => sum + ((c.duration || 0) * (c.progress || 0)) / 100,
      0
    );
    return {
      totalEnrolled,
      avgCompletion,
      streak: user?.streakDays || 0,
      totalHours: Math.round(totalHours * 10) / 10,
    };
  }, [enrolledCourses, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  const today = new Date();
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <DashboardLayout user={user}>
      <div
        className="rounded-2xl bg-gradient-to-br from-whimshare-primary to-whimshare-secondary h-32 sm:h-40 mb-8 bg-cover bg-center relative overflow-hidden"
        style={{ backgroundImage: user?.coverPhoto ? `url(${user.coverPhoto})` : undefined }}
      >
        <Link
          href="/settings"
          className="absolute bottom-3 right-3 bg-black/30 hover:bg-black/50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
        >
          Change cover
        </Link>
      </div>

      {quote && (
        <div className="mb-8 bg-whimshare-surface border-l-4 border-whimshare-primary rounded-xl shadow-sm p-6">
          <p className="text-lg italic text-whimshare-dark">"{quote.text}"</p>
          {quote.author && <p className="text-whimshare-muted text-sm mt-2">— {quote.author}</p>}
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-whimshare-dark mb-2">
          {greeting}, {user?.nickname || user?.fullName}!
        </h2>
        <p className="text-whimshare-muted text-lg">Keep up the momentum and continue learning. You're doing amazing!</p>
        <p className="text-whimshare-muted text-sm mt-2">
          {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Courses Enrolled', value: stats.totalEnrolled },
          { label: 'Completion', value: `${stats.avgCompletion}%` },
          { label: 'Learning Streak', value: `${stats.streak} days` },
          { label: 'Total Hours', value: stats.totalHours },
        ].map((stat) => (
          <div key={stat.label} className="bg-whimshare-surface rounded-xl shadow-sm p-5 border border-whimshare-border">
            <p className="text-whimshare-muted text-xs font-semibold mb-1 uppercase tracking-wide">{stat.label}</p>
            <p className="text-2xl font-bold text-whimshare-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h3 className="text-xl font-bold text-whimshare-dark">My Courses ({enrolledCourses.length})</h3>
        <div className="flex items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your courses..."
            className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition w-64 max-w-full"
          />
          <Link
            href="/courses"
            className="whitespace-nowrap bg-whimshare-primary text-white px-4 py-2 rounded-lg font-semibold hover:shadow-md transition"
          >
            Explore Courses
          </Link>
        </div>
      </div>

      {filteredCourses.length > 0 ? (
        <div id="enrolled" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const remainingHours = Math.max(0, Math.round(((course.duration || 0) * (1 - (course.progress || 0) / 100)) * 10) / 10);
            return (
              <Link
                key={course.id}
                href={`/courses/${course.id}`}
                className="bg-whimshare-surface border border-whimshare-border rounded-xl overflow-hidden shadow-md hover:shadow-lg transition transform hover:scale-105"
              >
                <div
                  className="h-40 bg-gradient-to-br from-whimshare-primary to-whimshare-secondary flex items-center justify-center"
                  style={{
                    backgroundImage: course.thumbnail ? `url(${course.thumbnail})` : undefined,
                    backgroundSize: 'cover',
                  }}
                >
                  {!course.thumbnail && <span className="text-4xl">📚</span>}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-whimshare-dark text-lg">{course.title}</h3>
                    {!!course.isPremium && (
                      <span className="shrink-0 bg-whimshare-accent text-whimshare-dark text-xs font-bold px-2 py-1 rounded-full">
                        Premium
                      </span>
                    )}
                  </div>
                  <p className="text-whimshare-muted text-sm mb-4">{course.description}</p>
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-whimshare-dark">Progress</span>
                      <span className="text-whimshare-primary">{course.progress}%</span>
                    </div>
                    <div className="w-full bg-whimshare-border rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-whimshare-primary to-whimshare-secondary h-2 rounded-full transition"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    {course.duration ? (
                      <p className="text-xs text-whimshare-muted mt-1">
                        {course.progress >= 100 ? 'Completed' : `~${remainingHours}h remaining`}
                      </p>
                    ) : null}
                  </div>
                  <button className="w-full bg-whimshare-primary text-white py-2 rounded-lg font-semibold hover:shadow-md transition">
                    Continue Learning
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-whimshare-surface rounded-xl border border-whimshare-border">
          <p className="text-whimshare-muted text-lg mb-4">
            {enrolledCourses.length === 0 ? "You haven't enrolled in any courses yet" : 'No courses match your search'}
          </p>
          {enrolledCourses.length === 0 && (
            <Link
              href="/courses"
              className="inline-block bg-whimshare-primary text-white px-6 py-3 rounded-lg font-semibold hover:shadow-md transition"
            >
              Explore Courses
            </Link>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
