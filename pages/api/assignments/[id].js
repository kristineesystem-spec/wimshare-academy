import { verifyToken, extractToken } from '../../../lib/auth';
import { getAssignmentById, getSubmissionForUser, getUserById } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const assignmentId = Number(req.query.id);
    const assignment = await getAssignmentById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const submission = await getSubmissionForUser(assignmentId, decoded.userId);
    const user = await getUserById(decoded.userId);

    res.status(200).json({ success: true, assignment, submission, isInstructor: user?.role === 'admin' });
  } catch (error) {
    console.error('Assignment detail error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
