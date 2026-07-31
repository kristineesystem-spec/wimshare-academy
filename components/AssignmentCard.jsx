import { useState } from 'react';
import axios from 'axios';

const STATUS_LABELS = {
  submitted: 'Submitted — awaiting review',
  reviewed: 'Reviewed',
  graded: 'Graded',
};

export default function AssignmentCard({ assignment, submission, onSubmitted }) {
  const [showForm, setShowForm] = useState(!submission);
  const [textResponse, setTextResponse] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      if (textResponse.trim()) formData.append('textResponse', textResponse.trim());
      if (file) formData.append('file', file);

      const token = localStorage.getItem('token');
      await axios.post(`/api/assignments/${assignment.id}/submit`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });

      setShowForm(false);
      setTextResponse('');
      setFile(null);
      onSubmitted?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-whimshare-surface border border-whimshare-border rounded-xl p-6">
      <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
        <h3 className="text-lg font-bold text-whimshare-dark">{assignment.title}</h3>
        {submission && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-whimshare-support/40 text-whimshare-dark">
            {STATUS_LABELS[submission.status] || submission.status}
          </span>
        )}
      </div>
      <p className="text-whimshare-muted text-sm mb-2">{assignment.description}</p>
      {assignment.dueDate && (
        <p className="text-xs text-whimshare-muted mb-3">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
      )}

      {submission && !showForm && (
        <div className="bg-whimshare-background rounded-lg p-4 mb-3 text-sm">
          {submission.textResponse && <p className="text-whimshare-dark whitespace-pre-wrap mb-2">{submission.textResponse}</p>}
          {submission.submissionFile && (
            <a href={submission.submissionFile} target="_blank" rel="noreferrer" className="text-whimshare-primary underline">
              View submitted file
            </a>
          )}
          {submission.feedback && (
            <div className="mt-3 pt-3 border-t border-whimshare-border">
              <p className="text-xs font-semibold text-whimshare-dark mb-1">Instructor Feedback</p>
              <p className="text-whimshare-dark">{submission.feedback}</p>
              {submission.grade != null && <p className="text-whimshare-primary font-semibold mt-1">Grade: {submission.grade}</p>}
            </div>
          )}
          <button
            onClick={() => setShowForm(true)}
            className="mt-3 text-sm text-whimshare-primary font-semibold hover:underline"
          >
            Resubmit
          </button>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            value={textResponse}
            onChange={(e) => setTextResponse(e.target.value)}
            placeholder="Write your response..."
            className="w-full px-4 py-2 border-2 border-whimshare-border rounded-lg bg-whimshare-surface text-whimshare-dark focus:outline-none focus:border-whimshare-primary transition"
            rows={4}
          />
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="text-sm text-whimshare-dark"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-whimshare-primary text-white px-5 py-2 rounded-lg font-semibold hover:shadow-md transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
            {submission && (
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2 rounded-lg font-semibold text-whimshare-dark hover:bg-whimshare-background transition"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
