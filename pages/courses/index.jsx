import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import DashboardLayout from '../../components/DashboardLayout';

export default function CourseCatalogPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [userRes, coursesRes, enrolledRes] = await Promise.all([
        axios.get('/api/users/profile', { headers }),
        axios.get('/api/courses'),
        axios.get('/api/courses/enrolled', { headers }),
      ]);
      setUser(userRes.data.user);
      setCourses(coursesRes.data.courses || []);
      setEnrolledIds(new Set((enrolledRes.data.courses || []).map((c) => c.id)));
    } catch (error) {
      console.error('Error loading course catalog:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/api/courses/enroll',
        { courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setEnrolledIds((prev) => new Set(prev).add(courseId));
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      alert(error.response?.data?.message || 'Could not enroll in this course. Please try again.');
    } finally {
      setEnrollingId(null);
    }
  };

  const filteredCourses = useMemo(() => {
    if (!search.trim()) return courses;
    const term = search.toLowerCase();
    return courses.filter(
      (c) => c.title?.toLowerCase().includes(term) || c.description?.toLowerCase().includes(term)
    );
  }, [courses, search]);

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
        <h1 className="text-3xl font-bold text-whimshare-dark">Explore Courses</h1>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or description..."
          className="px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition w-72 max-w-full"
        />
      </div>

      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const isEnrolled = enrolledIds.has(course.id);
            return (
              <div
                key={course.id}
                className="bg-whimshare-surface border border-whimshare-border rounded-xl overflow-hidden shadow-md hover:shadow-lg transition"
              >
                <Link href={`/courses/${course.id}`} className="block">
                  <div
                    className="h-40 bg-gradient-to-br from-whimshare-accent to-whimshare-support flex items-center justify-center"
                    style={{
                      backgroundImage: course.thumbnail ? `url(${course.thumbnail})` : undefined,
                      backgroundSize: 'cover',
                    }}
                  >
                    {!course.thumbnail && <span className="text-4xl">✨</span>}
                  </div>
                  <div className="px-4 pt-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold text-whimshare-dark text-lg">{course.title}</h3>
                      {!!course.isPremium && (
                        <span className="shrink-0 bg-whimshare-accent text-whimshare-dark text-xs font-bold px-2 py-1 rounded-full">
                          Premium
                        </span>
                      )}
                    </div>
                    <p className="text-whimshare-muted text-sm mb-2">{course.description}</p>
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {course.category && (
                        <span className="inline-block bg-whimshare-accent/30 text-whimshare-dark text-xs px-3 py-1 rounded-full font-semibold">
                          {course.category}
                        </span>
                      )}
                      {course.level && (
                        <span className="inline-block bg-whimshare-support/30 text-whimshare-dark text-xs px-3 py-1 rounded-full font-semibold">
                          {course.level}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
                <div className="px-4 pb-4">
                  {isEnrolled ? (
                    <Link
                      href={`/courses/${course.id}`}
                      className="block text-center w-full bg-whimshare-support text-whimshare-dark py-2 rounded-lg font-semibold hover:shadow-md transition"
                    >
                      Enrolled ✓ — View Course
                    </Link>
                  ) : course.isPremium ? (
                    <button
                      onClick={() => alert('Premium checkout is coming soon!')}
                      className="w-full bg-whimshare-accent text-whimshare-dark py-2 rounded-lg font-semibold hover:shadow-md transition"
                    >
                      Upgrade to Enroll
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEnroll(course.id)}
                      disabled={enrollingId === course.id}
                      className="w-full bg-whimshare-primary text-white py-2 rounded-lg font-semibold hover:shadow-md transition disabled:opacity-50"
                    >
                      {enrollingId === course.id ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-whimshare-surface rounded-xl border border-whimshare-border">
          <p className="text-whimshare-muted text-lg">No courses match your search.</p>
        </div>
      )}
    </DashboardLayout>
  );
}
