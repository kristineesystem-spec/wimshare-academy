import { verifyToken, extractToken } from '../../../lib/auth';
import { getNotesByUser, createNote } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    if (req.method === 'GET') {
      const courseId = req.query.courseId ? Number(req.query.courseId) : null;
      const notes = await getNotesByUser(decoded.userId, courseId);
      return res.status(200).json({ success: true, notes });
    }

    if (req.method === 'POST') {
      const { content, courseId, lessonId } = req.body;
      if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Note cannot be empty' });
      }
      const id = await createNote(decoded.userId, courseId || null, lessonId || null, content.trim());
      return res.status(201).json({ success: true, id });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Notes error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
