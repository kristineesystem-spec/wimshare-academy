import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardLayout from '../../components/DashboardLayout';
import AssignmentCard from '../../components/AssignmentCard';

export default function CourseDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState({});
  const [enrollment, setEnrollment] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  const [discussions, setDiscussions] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [noteFilter, setNoteFilter] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    if (id) fetchAll();
  }, [id]);

  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

  const fetchAll = async () => {
    try {
      const [userRes, contentRes, discussionsRes, notesRes] = await Promise.all([
        axios.get('/api/users/profile', { headers: authHeaders() }),
        axios.get(`/api/courses/${id}/content`, { headers: authHeaders() }),
        axios.get(`/api/courses/${id}/discussions`, { headers: authHeaders() }),
        axios.get(`/api/notes?courseId=${id}`, { headers: authHeaders() }),
      ]);

      setUser(userRes.data.user);
      setCourse(contentRes.data.course);
      setModules(contentRes.data.modules || []);
      setProgress(contentRes.data.progress || {});
      setEnrollment(contentRes.data.enrollment);
      setDiscussions(discussionsRes.data.discussions || []);
      setNotes(notesRes.data.notes || []);

      const firstLesson = contentRes.data.modules?.[0]?.lessons?.[0];
      if (firstLesson) setSelectedLessonId(firstLesson.id);

      await fetchAssignments();
    } catch (error) {
      console.error('Error loading course:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      const assignmentsRes = await axios.get(`/api/assignments?mock=false&courseId=${id}`, { headers: authHeaders() });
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
      console.error('Error loading assignments:', error);
    }
  };

  const allLessons = useMemo(() => modules.flatMap((m) => m.lessons), [modules]);
  const selectedLesson = allLessons.find((l) => l.id === selectedLessonId);
  const totalLessons = allLessons.length;
  const completedCount = Object.values(progress).filter(Boolean).length;

  const handleMarkComplete = async () => {
    if (!selectedLessonId) return;
    setCompleting(true);
    try {
      const response = await axios.post(
        `/api/lessons/${selectedLessonId}/complete`,
        {},
        { headers: authHeaders() }
      );
      setProgress((prev) => ({ ...prev, [selectedLessonId]: true }));
      setEnrollment((prev) => (prev ? { ...prev, progress: response.data.progress } : prev));
      if (response.data.badgesEarned?.length) {
        alert(`🎉 New badge${response.data.badgesEarned.length > 1 ? 's' : ''} earned: ${response.data.badgesEarned.join(', ')}`);
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
    } finally {
      setCompleting(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setPostingComment(true);
    try {
      const response = await axios.post(
        `/api/courses/${id}/discussions`,
        { comment: newComment, lessonId: selectedLessonId },
        { headers: authHeaders() }
      );
      setDiscussions(response.data.discussions || []);
      setNewComment('');
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setPostingComment(false);
    }
  };

  const handleMarkAnswer = async (discussionId, isAnswer) => {
    try {
      await axios.post(`/api/discussions/${discussionId}/answer`, { isAnswer }, { headers: authHeaders() });
      setDiscussions((prev) => prev.map((d) => (d.id === discussionId ? { ...d, isAnswer: isAnswer ? 1 : 0 } : d)));
    } catch (error) {
      console.error('Error marking answer:', error);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSavingNote(true);
    try {
      await axios.post(
        '/api/notes',
        { content: newNote, courseId: Number(id), lessonId: selectedLessonId },
        { headers: authHeaders() }
      );
      const notesRes = await axios.get(`/api/notes?courseId=${id}`, { headers: authHeaders() });
      setNotes(notesRes.data.notes || []);
      setNewNote('');
    } catch (error) {
      console.error('Error saving note:', error);
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await axios.delete(`/api/notes/${noteId}`, { headers: authHeaders() });
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const filteredNotes = notes.filter((n) => n.content.toLowerCase().includes(noteFilter.toLowerCase()));

  if (loading || !course) {
    return (
      <div className="min-h-screen bg-whimshare-background flex items-center justify-center">
        <div className="text-whimshare-primary text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-whimshare-dark mb-2">{course.title}</h1>
        <p className="text-whimshare-muted mb-3">{course.description}</p>
        {enrollment && (
          <div className="max-w-md">
            <div className="flex justify-between text-sm mb-1">
              <span className="font-semibold text-whimshare-dark">Course Progress</span>
              <span className="text-whimshare-primary">
                {enrollment.progress}% ({completedCount}/{totalLessons} lessons)
              </span>
            </div>
            <div className="w-full bg-whimshare-border rounded-full h-2">
              <div
                className="bg-gradient-to-r from-whimshare-primary to-whimshare-secondary h-2 rounded-full transition"
                style={{ width: `${enrollment.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-4">
            <h2 className="font-bold text-whimshare-dark mb-3">Curriculum</h2>
            {modules.length === 0 ? (
              <p className="text-whimshare-muted text-sm">Content for this course is coming soon.</p>
            ) : (
              <div className="space-y-3">
                {modules.map((mod) => (
                  <div key={mod.id}>
                    <p className="font-semibold text-whimshare-dark text-sm mb-1">{mod.title}</p>
                    <div className="space-y-1">
                      {mod.lessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`w-full flex items-center gap-2 text-left px-3 py-2 rounded-lg text-sm transition ${
                            selectedLessonId === lesson.id
                              ? 'bg-whimshare-primary text-white'
                              : 'hover:bg-whimshare-background text-whimshare-dark'
                          }`}
                        >
                          <span>{progress[lesson.id] ? '✅' : '○'}</span>
                          <span className="truncate">{lesson.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedLesson && (
            <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-6">
              <h3 className="text-xl font-bold text-whimshare-dark mb-3">{selectedLesson.title}</h3>
              {selectedLesson.videoUrl && (
                <p className="text-whimshare-muted text-sm mb-2">🎥 Video: {selectedLesson.videoUrl}</p>
              )}
              {selectedLesson.pdfUrl && (
                <p className="text-whimshare-muted text-sm mb-2">📄 PDF: {selectedLesson.pdfUrl}</p>
              )}
              <p className="text-whimshare-dark whitespace-pre-wrap mb-4">
                {selectedLesson.content || 'No content added for this lesson yet.'}
              </p>
              <button
                onClick={handleMarkComplete}
                disabled={completing || progress[selectedLessonId]}
                className="bg-whimshare-primary text-white px-5 py-2 rounded-lg font-semibold hover:shadow-md transition disabled:opacity-50"
              >
                {progress[selectedLessonId] ? 'Completed ✓' : completing ? 'Saving...' : 'Mark as Complete'}
              </button>
            </div>
          )}

          {assignments.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-bold text-whimshare-dark">Assignments</h3>
              {assignments.map((a) => (
                <AssignmentCard
                  key={a.id}
                  assignment={a}
                  submission={submissions[a.id]}
                  onSubmitted={fetchAssignments}
                />
              ))}
            </div>
          )}

          <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-6">
            <h3 className="font-bold text-whimshare-dark mb-4">Discussion</h3>
            <form onSubmit={handlePostComment} className="mb-6">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Ask a question or share your thoughts..."
                className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition mb-2"
                rows={2}
              />
              <button
                type="submit"
                disabled={postingComment}
                className="bg-whimshare-primary text-white px-4 py-2 rounded-lg font-semibold hover:shadow-md transition disabled:opacity-50"
              >
                {postingComment ? 'Posting...' : 'Post'}
              </button>
            </form>

            <div className="space-y-4">
              {discussions.length === 0 && (
                <p className="text-whimshare-muted text-sm">No discussion yet — be the first to post!</p>
              )}
              {discussions.map((d) => (
                <div
                  key={d.id}
                  className={`p-4 rounded-lg border ${d.isAnswer ? 'border-whimshare-primary bg-whimshare-primary/5' : 'border-whimshare-border'}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <span className="font-semibold text-whimshare-dark text-sm">
                      {d.nickname || d.fullName} {d.role === 'admin' && <span className="text-whimshare-primary">(Instructor)</span>}
                    </span>
                    <span className="text-xs text-whimshare-muted">{new Date(d.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-whimshare-dark text-sm mb-2">{d.comment}</p>
                  <div className="flex items-center gap-3">
                    {!!d.isAnswer && <span className="text-xs font-semibold text-whimshare-primary">✓ Marked as Answer</span>}
                    {user?.role === 'admin' && (
                      <button
                        onClick={() => handleMarkAnswer(d.id, !d.isAnswer)}
                        className="text-xs text-whimshare-muted hover:text-whimshare-primary underline"
                      >
                        {d.isAnswer ? 'Unmark answer' : 'Mark as answer'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-4 h-fit">
          <h3 className="font-bold text-whimshare-dark mb-3">My Notes</h3>
          <input
            type="search"
            value={noteFilter}
            onChange={(e) => setNoteFilter(e.target.value)}
            placeholder="Search notes..."
            className="w-full px-3 py-1.5 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm focus:outline-none focus:border-whimshare-primary transition mb-3"
          />
          <form onSubmit={handleAddNote} className="mb-4">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={selectedLesson ? `Note for "${selectedLesson.title}"...` : 'General note...'}
              className="w-full px-3 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark text-sm focus:outline-none focus:border-whimshare-primary transition mb-2"
              rows={2}
            />
            <button
              type="submit"
              disabled={savingNote}
              className="w-full bg-whimshare-primary text-white py-1.5 rounded-lg font-semibold text-sm hover:shadow-md transition disabled:opacity-50"
            >
              {savingNote ? 'Saving...' : 'Add Note'}
            </button>
          </form>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredNotes.length === 0 && <p className="text-whimshare-muted text-xs">No notes yet.</p>}
            {filteredNotes.map((note) => (
              <div key={note.id} className="p-3 bg-whimshare-background rounded-lg text-sm">
                <p className="text-whimshare-dark whitespace-pre-wrap mb-1">{note.content}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-whimshare-muted">{new Date(note.updatedAt).toLocaleDateString()}</span>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
