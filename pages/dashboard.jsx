import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('enrolled');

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

      const [userRes, enrolledRes, coursesRes] = await Promise.all([
        axios.get('/api/users/profile', { headers }),
        axios.get('/api/courses/enrolled', { headers }),
        axios.get('/api/courses'),
      ]);

      setUser(userRes.data.user);
      setEnrolledCourses(enrolledRes.data.courses || []);

      // Filter out already enrolled courses
      const enrolled = new Set((enrolledRes.data.courses || []).map((c) => c.id));
      setAvailableCourses(
        (coursesRes.data.courses || []).filter((c) => !enrolled.has(c.id))
      );
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    router.push('/login');
  };

  const handleEnroll = async (courseId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/api/courses/enroll',
        { courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-wimshare-background flex items-center justify-center">
        <div className="text-wimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  const today = new Date();
  const greeting = today.getHours() < 12 ? 'Good morning' : 'Good afternoon';

  return (
    <div className="min-h-screen bg-wimshare-background">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-wimshare-primary">Wimshare Academy</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/profile"
              className="flex items-center gap-2 hover:bg-wimshare-background rounded-lg p-2 transition"
            >
              <div className="w-10 h-10 bg-wimshare-primary rounded-full flex items-center justify-center text-white font-semibold">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-wimshare-primary border-2 border-wimshare-primary rounded-lg hover:bg-wimshare-primary hover:text-white transition font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-wimshare-dark mb-2">
            {greeting}, {user?.nickname || user?.fullName}! 
          </h2>
          <p className="text-gray-600 text-lg">
            Keep up the momentum and continue learning. You're doing amazing!
          </p>
          <p className="text-gray-500 text-sm mt-2">
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b-2 border-gray-200">
          <button
            onClick={() => setActiveTab('enrolled')}
            className={`pb-4 px-2 font-semibold transition ${
              activeTab === 'enrolled'
                ? 'text-wimshare-primary border-b-2 border-wimshare-primary'
                : 'text-gray-600 hover:text-wimshare-primary'
            }`}
          >
            My Courses ({enrolledCourses.length})
          </button>
          <button
            onClick={() => setActiveTab('available')}
            className={`pb-4 px-2 font-semibold transition ${
              activeTab === 'available'
                ? 'text-wimshare-primary border-b-2 border-wimshare-primary'
                : 'text-gray-600 hover:text-wimshare-primary'
            }`}
          >
            Explore ({availableCourses.length})
          </button>
        </div>

        {/* Enrolled Courses Section */}
        {activeTab === 'enrolled' && (
          <div>
            {enrolledCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.id}`}
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition transform hover:scale-105"
                  >
                    <div
                      className="h-40 bg-gradient-to-br from-wimshare-primary to-wimshare-secondary flex items-center justify-center"
                      style={{
                        backgroundImage: course.thumbnail
                          ? `url(${course.thumbnail})`
                          : undefined,
                        backgroundSize: 'cover',
                      }}
                    >
                      {!course.thumbnail && (
                        <span className="text-4xl">📚</span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-wimshare-dark text-lg mb-2">
                        {course.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4">{course.description}</p>
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-semibold text-wimshare-dark">Progress</span>
                          <span className="text-wimshare-primary">{course.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-wimshare-primary to-wimshare-secondary h-2 rounded-full transition"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                      </div>
                      <button className="w-full bg-wimshare-primary text-white py-2 rounded-lg font-semibold hover:shadow-md transition">
                        Continue Learning
                      </button>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg mb-4">You haven't enrolled in any courses yet</p>
                <button
                  onClick={() => setActiveTab('available')}
                  className="bg-wimshare-primary text-white px-6 py-3 rounded-lg font-semibold hover:shadow-md transition"
                >
                  Explore Courses
                </button>
              </div>
            )}
          </div>
        )}

        {/* Available Courses Section */}
        {activeTab === 'available' && (
          <div>
            {availableCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableCourses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition"
                  >
                    <div
                      className="h-40 bg-gradient-to-br from-wimshare-accent to-wimshare-support flex items-center justify-center"
                      style={{
                        backgroundImage: course.thumbnail
                          ? `url(${course.thumbnail})`
                          : undefined,
                        backgroundSize: 'cover',
                      }}
                    >
                      {!course.thumbnail && (
                        <span className="text-4xl">✨</span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-wimshare-dark text-lg mb-2">
                        {course.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-2">{course.description}</p>
                      <div className="flex gap-2 mb-4 flex-wrap">
                        {course.category && (
                          <span className="inline-block bg-wimshare-accent/30 text-wimshare-dark text-xs px-3 py-1 rounded-full font-semibold">
                            {course.category}
                          </span>
                        )}
                        {course.level && (
                          <span className="inline-block bg-wimshare-support/30 text-wimshare-dark text-xs px-3 py-1 rounded-full font-semibold">
                            {course.level}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleEnroll(course.id)}
                        className="w-full bg-wimshare-primary text-white py-2 rounded-lg font-semibold hover:shadow-md transition"
                      >
                        Enroll Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">All courses enrolled!</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 py-6">
        <p className="text-center text-xs text-gray-500">
          Created by Kristine Mae Vencio © 2026
        </p>
      </footer>
    </div>
  );
}
