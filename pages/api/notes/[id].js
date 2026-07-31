import { verifyToken, extractToken } from '../../../lib/auth';
import { updateNote, deleteNote } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const noteId = Number(req.query.id);

    if (req.method === 'PUT') {
      const { content } = req.body;
      if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Note cannot be empty' });
      }
      await updateNote(noteId, decoded.userId, content.trim());
      return res.status(200).json({ success: true });
    }

    if (req.method === 'DELETE') {
      await deleteNote(noteId, decoded.userId);
      return res.status(200).json({ success: true });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Note update/delete error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
