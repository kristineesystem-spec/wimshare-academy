import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import AssignmentCard from '../components/AssignmentCard';

export default function MockClientPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchAll();
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

  const fetchAll = async () => {
    try {
      const [userRes, assignmentsRes] = await Promise.all([
        axios.get('/api/users/profile', { headers: authHeaders() }),
        axios.get('/api/assignments?mock=true', { headers: authHeaders() }),
      ]);
      setUser(userRes.data.user);
      const list = assignmentsRes.data.assignments || [];
      setAssignments(list);

      const detailResults = await Promise.all(
        list.map((a) => axios.get(`/api/assignments/${a.id}`, { headers: authHeaders() }))
      );
      const subMap = {};
      detailResults.forEach((res, idx) => {
        subMap[list[idx].id] = res.data.submission;
      });
      setSubmissions(subMap);
    } catch (error) {
      console.error('Error loading mock client scenarios:', error);
    } finally {
      setLoading(false);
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
      <h1 className="text-3xl font-bold text-whimshare-dark mb-2">Mock Client Projects</h1>
      <p className="text-whimshare-muted mb-8">
        Real-world scenarios to build your portfolio. Submit your deliverable and get feedback from your instructor.
      </p>

      {assignments.length === 0 ? (
        <div className="text-center py-12 bg-whimshare-surface rounded-xl border border-whimshare-border">
          <p className="text-whimshare-muted">No mock client projects yet — check back soon!</p>
        </div>
      ) : (
        <div id="activity" className="space-y-4">
          {assignments.map((a) => (
            <AssignmentCard
              key={a.id}
              assignment={a}
              submission={submissions[a.id]}
              onSubmitted={fetchAll}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
