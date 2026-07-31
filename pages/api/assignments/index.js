import { verifyToken, extractToken } from '../../../lib/auth';
import { getAssignments, createAssignment } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded && req.method === 'GET') {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    if (req.method === 'GET') {
      const isMockClient = req.query.mock !== undefined ? req.query.mock === 'true' : undefined;
      const courseId = req.query.courseId ? Number(req.query.courseId) : undefined;
      const assignments = await getAssignments({ isMockClient, courseId });
      return res.status(200).json({ success: true, assignments });
    }

    if (req.method === 'POST') {
      if (!(await isAdminRequest(req))) {
        return res.status(403).json({ success: false, message: 'Only the instructor can create assignments' });
      }
      const { courseId, title, description, isMockClient, dueDate } = req.body;
      if (!title) {
        return res.status(400).json({ success: false, message: 'Title is required' });
      }
      const id = await createAssignment({ courseId, title, description, isMockClient, dueDate });
      return res.status(201).json({ success: true, id });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Assignments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
