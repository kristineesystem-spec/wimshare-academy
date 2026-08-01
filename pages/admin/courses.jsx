import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const EMPTY_COURSE = {
  title: '', description: '', category: '', level: 'Beginner', duration: '',
  instructor: '', thumbnail: '', isPremium: false, price: 0,
};

function LessonEditor({ lesson, authHeaders, onSaved, onDeleted, onCancel }) {
  const [form, setForm] = useState({
    title: lesson.title || '',
    content: lesson.content || '',
    framework: lesson.framework || '',
    practicalExample: lesson.practicalExample || '',
    template: lesson.template || '',
    videoScript: lesson.videoScript || '',
    visualDescription: lesson.visualDescription || '',
    videoUrl: lesson.videoUrl || '',
    pdfUrl: lesson.pdfUrl || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`/api/lessons/${lesson.id}`, form, { headers: authHeaders() });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete lesson "${lesson.title}"? This cannot be undone.`)) return;
    await axios.delete(`/api/lessons/${lesson.id}`, { headers: authHeaders() });
    onDeleted();
  };

  const field = (key, label, rows = 3) => (
    <div>
      <label className="block text-xs font-semibold text-whimshare-muted mb-1">{label}</label>
      <textarea
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        rows={rows}
        className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm"
      />
    </div>
  );

  return (
    <div className="bg-whimshare-surface border-2 border-whimshare-primary rounded-lg p-4 space-y-3">
      <div>
        <label className="block text-xs font-semibold text-whimshare-muted mb-1">Title</label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm font-semibold"
        />
      </div>
      {field('content', 'Main Content', 6)}
      {field('framework', 'Framework / Key Takeaway', 2)}
      {field('practicalExample', 'Practical Example', 4)}
      {field('template', 'Template / Checklist', 4)}
      {field('videoScript', 'Video Script', 8)}
      {field('visualDescription', 'Visual Description', 2)}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-whimshare-muted mb-1">Video URL (optional)</label>
          <input type="text" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-whimshare-muted mb-1">PDF URL (optional)</label>
          <input type="text" value={form.pdfUrl} onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })} className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm" />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <button onClick={handleSave} disabled={saving} className="bg-whimshare-primary text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">
          {saving ? 'Saving...' : 'Save Lesson'}
        </button>
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-semibold text-whimshare-dark hover:bg-whimshare-background transition">
          Cancel
        </button>
        <button onClick={handleDelete} className="ml-auto text-sm text-red-500 font-semibold hover:underline">
          Delete Lesson
        </button>
      </div>
    </div>
  );
}

function CourseContentManager({ course, authHeaders }) {
  const [content, setContent] = useState(null);
  const [moduleForm, setModuleForm] = useState({ title: '', description: '' });
  const [lessonForms, setLessonForms] = useState({});
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [moduleEditForm, setModuleEditForm] = useState({ title: '', description: '' });

  const fetchContent = async () => {
    try {
      const res = await axios.get(`/api/courses/${course.id}/content`, { headers: authHeaders() });
      setContent(res.data);
    } catch (error) {
      setContent({ modules: [] });
    }
  };

  useEffect(() => {
    fetchContent();
  }, [course.id]);

  const handleAddModule = async (e) => {
    e.preventDefault();
    if (!moduleForm.title.trim()) return;
    await axios.post(`/api/courses/${course.id}/modules`, moduleForm, { headers: authHeaders() });
    setModuleForm({ title: '', description: '' });
    fetchContent();
  };

  const handleAddLesson = async (moduleId) => {
    const form = lessonForms[moduleId] || { title: '', content: '' };
    if (!form.title?.trim()) return;
    await axios.post(`/api/modules/${moduleId}/lessons`, form, { headers: authHeaders() });
    setLessonForms((prev) => ({ ...prev, [moduleId]: { title: '', content: '' } }));
    fetchContent();
  };

  const startEditModule = (mod) => {
    setEditingModuleId(mod.id);
    setModuleEditForm({ title: mod.title, description: mod.description || '' });
  };

  const handleSaveModule = async (moduleId) => {
    await axios.put(`/api/modules/${moduleId}`, moduleEditForm, { headers: authHeaders() });
    setEditingModuleId(null);
    fetchContent();
  };

  const handleDeleteModule = async (mod) => {
    if (!confirm(`Delete module "${mod.title}" and all ${mod.lessons.length} lesson(s) inside it? This cannot be undone.`)) return;
    await axios.delete(`/api/modules/${mod.id}`, { headers: authHeaders() });
    fetchContent();
  };

  if (!content) return <p className="text-whimshare-muted text-sm">Loading content...</p>;

  return (
    <div className="mt-4 pt-4 border-t border-whimshare-border space-y-4">
      {content.modules.map((mod) => (
        <div key={mod.id} className="bg-whimshare-background rounded-lg p-4">
          {editingModuleId === mod.id ? (
            <div className="space-y-2 mb-3">
              <input
                type="text"
                value={moduleEditForm.title}
                onChange={(e) => setModuleEditForm({ ...moduleEditForm, title: e.target.value })}
                className="w-full px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm font-semibold"
              />
              <textarea
                value={moduleEditForm.description}
                onChange={(e) => setModuleEditForm({ ...moduleEditForm, description: e.target.value })}
                rows={2}
                placeholder="Module description"
                className="w-full px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm"
              />
              <div className="flex gap-2">
                <button onClick={() => handleSaveModule(mod.id)} className="bg-whimshare-primary text-white px-3 py-1.5 rounded-lg text-sm font-semibold">Save</button>
                <button onClick={() => setEditingModuleId(null)} className="px-3 py-1.5 rounded-lg text-sm font-semibold text-whimshare-dark hover:bg-whimshare-surface transition">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <p className="font-semibold text-whimshare-dark">{mod.title}</p>
              <div className="flex gap-2">
                <button onClick={() => startEditModule(mod)} className="text-xs text-whimshare-dark font-semibold hover:underline">Edit Module</button>
                <button onClick={() => handleDeleteModule(mod)} className="text-xs text-red-500 font-semibold hover:underline">Delete Module</button>
              </div>
            </div>
          )}

          <div className="space-y-2 mb-3">
            {mod.lessons.map((l) => (
              editingLessonId === l.id ? (
                <LessonEditor
                  key={l.id}
                  lesson={l}
                  authHeaders={authHeaders}
                  onSaved={() => { setEditingLessonId(null); fetchContent(); }}
                  onDeleted={() => { setEditingLessonId(null); fetchContent(); }}
                  onCancel={() => setEditingLessonId(null)}
                />
              ) : (
                <button
                  key={l.id}
                  onClick={() => setEditingLessonId(l.id)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-whimshare-dark bg-whimshare-surface hover:bg-whimshare-primary/10 transition border border-whimshare-border"
                >
                  {l.title}
                </button>
              )
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="New lesson title"
              value={lessonForms[mod.id]?.title || ''}
              onChange={(e) => setLessonForms((prev) => ({ ...prev, [mod.id]: { ...prev[mod.id], title: e.target.value } }))}
              className="flex-1 px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm"
            />
            <button
              onClick={() => handleAddLesson(mod.id)}
              className="bg-whimshare-primary text-white px-3 py-1.5 rounded-lg text-sm font-semibold"
            >
              Add Lesson
            </button>
          </div>
        </div>
      ))}

      <form onSubmit={handleAddModule} className="flex gap-2">
        <input
          type="text"
          placeholder="New module title"
          value={moduleForm.title}
          onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
          className="flex-1 px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm"
        />
        <button type="submit" className="bg-whimshare-dark text-white px-3 py-1.5 rounded-lg text-sm font-semibold">
          Add Module
        </button>
      </form>
    </div>
  );
}

function SubmissionsPanel({ assignment, authHeaders }) {
  const [submissions, setSubmissions] = useState(null);
  const [reviewForms, setReviewForms] = useState({});

  const fetchSubmissions = async () => {
    const res = await axios.get(`/api/assignments/${assignment.id}/submissions`, { headers: authHeaders() });
    setSubmissions(res.data.submissions || []);
  };

  useEffect(() => {
    fetchSubmissions();
  }, [assignment.id]);

  const handleReview = async (submissionId) => {
    const form = reviewForms[submissionId] || {};
    await axios.post(`/api/submissions/${submissionId}/review`, form, { headers: authHeaders() });
    fetchSubmissions();
  };

  if (submissions === null) return <p className="text-whimshare-muted text-sm">Loading submissions...</p>;

  return (
    <div className="mt-4 pt-4 border-t border-whimshare-border space-y-3">
      {submissions.length === 0 && <p className="text-whimshare-muted text-sm">No submissions yet.</p>}
      {submissions.map((s) => (
        <div key={s.id} className="bg-whimshare-background rounded-lg p-4 text-sm">
          <p className="font-semibold text-whimshare-dark mb-1">{s.fullName} · <span className="font-normal text-whimshare-muted">{s.status}</span></p>
          {s.textResponse && <p className="text-whimshare-dark mb-2">{s.textResponse}</p>}
          {s.submissionFile && (
            <a href={s.submissionFile} target="_blank" rel="noreferrer" className="text-whimshare-primary underline block mb-2">
              View file
            </a>
          )}
          <div className="flex gap-2 flex-wrap">
            <input
              type="text"
              placeholder="Feedback"
              defaultValue={s.feedback || ''}
              onChange={(e) => setReviewForms((prev) => ({ ...prev, [s.id]: { ...prev[s.id], feedback: e.target.value } }))}
              className="flex-1 min-w-[150px] px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm"
            />
            <input
              type="number"
              placeholder="Grade"
              defaultValue={s.grade ?? ''}
              onChange={(e) => setReviewForms((prev) => ({ ...prev, [s.id]: { ...prev[s.id], grade: e.target.value } }))}
              className="w-24 px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm"
            />
            <button
              onClick={() => handleReview(s.id)}
              className="bg-whimshare-primary text-white px-3 py-1.5 rounded-lg text-sm font-semibold"
            >
              Save Review
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [editingId, setEditingId] = useState(null);
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [expandedAssignment, setExpandedAssignment] = useState(null);
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', courseId: '', isMockClient: false });

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      router.push('/admin');
      return;
    }
    fetchAll();
  }, []);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('adminToken')}` });

  const fetchAll = async () => {
    try {
      const [coursesRes, assignmentsRes] = await Promise.all([
        axios.get('/api/courses'),
        axios.get('/api/assignments', { headers: authHeaders() }),
      ]);
      setCourses(coursesRes.data.courses || []);
      setAssignments(assignmentsRes.data.assignments || []);
    } catch (error) {
      console.error('Error loading admin course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    const payload = { ...courseForm, duration: Number(courseForm.duration) || 0, price: Number(courseForm.price) || 0 };
    if (editingId) {
      await axios.put(`/api/courses/${editingId}/manage`, payload, { headers: authHeaders() });
    } else {
      await axios.post('/api/courses', payload, { headers: authHeaders() });
    }
    setCourseForm(EMPTY_COURSE);
    setEditingId(null);
    fetchAll();
  };

  const handleEditCourse = (course) => {
    setCourseForm({
      title: course.title, description: course.description || '', category: course.category || '',
      level: course.level || 'Beginner', duration: course.duration || '', instructor: course.instructor || '',
      thumbnail: course.thumbnail || '', isPremium: !!course.isPremium, price: course.price || 0,
    });
    setEditingId(course.id);
  };

  const handleDeleteCourse = async (id) => {
    if (!confirm('Delete this course? This cannot be undone.')) return;
    await axios.delete(`/api/courses/${id}/manage`, { headers: authHeaders() });
    fetchAll();
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!assignmentForm.title.trim()) return;
    await axios.post('/api/assignments', {
      ...assignmentForm,
      courseId: assignmentForm.isMockClient ? null : (assignmentForm.courseId || null),
    }, { headers: authHeaders() });
    setAssignmentForm({ title: '', description: '', courseId: '', isMockClient: false });
    fetchAll();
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
      <h1 className="text-2xl font-bold text-whimshare-dark mb-6">Manage Courses</h1>

      <form onSubmit={handleSaveCourse} className="bg-whimshare-surface rounded-2xl shadow-md p-6 border border-whimshare-border mb-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" placeholder="Title" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark sm:col-span-2" required />
        <textarea placeholder="Description" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark sm:col-span-2" rows={2} />
        <input type="text" placeholder="Category" value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark" />
        <select value={courseForm.level} onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark">
          <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
        </select>
        <input type="number" placeholder="Duration (hours)" value={courseForm.duration} onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark" />
        <input type="text" placeholder="Instructor" value={courseForm.instructor} onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark" />
        <input type="text" placeholder="Thumbnail URL (optional)" value={courseForm.thumbnail} onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark sm:col-span-2" />
        <label className="flex items-center gap-2 text-sm text-whimshare-dark">
          <input type="checkbox" checked={courseForm.isPremium} onChange={(e) => setCourseForm({ ...courseForm, isPremium: e.target.checked })} />
          Premium course
        </label>
        {courseForm.isPremium && (
          <input type="number" placeholder="Price ($)" value={courseForm.price} onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })} className="px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark" />
        )}
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" className="bg-whimshare-primary text-white px-5 py-2 rounded-lg font-semibold hover:shadow-md transition">
            {editingId ? 'Save Changes' : 'Add Course'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setCourseForm(EMPTY_COURSE); }} className="px-5 py-2 rounded-lg font-semibold text-whimshare-dark hover:bg-whimshare-background transition">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3 mb-10">
        {courses.map((course) => (
          <div key={course.id} className="bg-whimshare-surface rounded-xl shadow-sm p-5 border border-whimshare-border">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <p className="font-bold text-whimshare-dark">{course.title} {!!course.isPremium && <span className="text-xs bg-whimshare-accent px-2 py-0.5 rounded-full ml-2">Premium</span>}</p>
                <p className="text-whimshare-muted text-sm">{course.category} · {course.level} · {course.duration}h</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setExpandedCourse(expandedCourse === course.id ? null : course.id)} className="text-sm text-whimshare-primary font-semibold hover:underline">
                  {expandedCourse === course.id ? 'Hide Content' : 'Manage Content'}
                </button>
                <button onClick={() => handleEditCourse(course)} className="text-sm text-whimshare-dark font-semibold hover:underline">Edit</button>
                <button onClick={() => handleDeleteCourse(course.id)} className="text-sm text-red-500 font-semibold hover:underline">Delete</button>
              </div>
            </div>
            {expandedCourse === course.id && <CourseContentManager course={course} authHeaders={authHeaders} />}
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-bold text-whimshare-dark mb-6">Assignments &amp; Mock Client Scenarios</h2>

      <form onSubmit={handleCreateAssignment} className="bg-whimshare-surface rounded-2xl shadow-md p-6 border border-whimshare-border mb-8 space-y-3">
        <input type="text" placeholder="Title" value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark" required />
        <textarea placeholder="Description" value={assignmentForm.description} onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })} className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark" rows={2} />
        <label className="flex items-center gap-2 text-sm text-whimshare-dark">
          <input type="checkbox" checked={assignmentForm.isMockClient} onChange={(e) => setAssignmentForm({ ...assignmentForm, isMockClient: e.target.checked })} />
          This is a Mock Client scenario (not tied to a course)
        </label>
        {!assignmentForm.isMockClient && (
          <select value={assignmentForm.courseId} onChange={(e) => setAssignmentForm({ ...assignmentForm, courseId: e.target.value })} className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark">
            <option value="">Select a course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        )}
        <button type="submit" className="bg-whimshare-primary text-white px-5 py-2 rounded-lg font-semibold hover:shadow-md transition">
          Add Assignment
        </button>
      </form>

      <div className="space-y-3">
        {assignments.map((a) => (
          <div key={a.id} className="bg-whimshare-surface rounded-xl shadow-sm p-5 border border-whimshare-border">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <p className="font-bold text-whimshare-dark">{a.title} {!!a.isMockClient && <span className="text-xs bg-whimshare-support px-2 py-0.5 rounded-full ml-2">Mock Client</span>}</p>
                <p className="text-whimshare-muted text-sm">{a.description}</p>
              </div>
              <button onClick={() => setExpandedAssignment(expandedAssignment === a.id ? null : a.id)} className="text-sm text-whimshare-primary font-semibold hover:underline">
                {expandedAssignment === a.id ? 'Hide Submissions' : 'View Submissions'}
              </button>
            </div>
            {expandedAssignment === a.id && <SubmissionsPanel assignment={a} authHeaders={authHeaders} />}
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
