import { updateLesson, deleteLesson } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

const ALLOWED_FIELDS = [
  'title', 'content', 'framework', 'practicalExample', 'template',
  'videoScript', 'visualDescription', 'videoUrl', 'pdfUrl', 'orderIndex',
];

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Only the instructor can manage lessons' });
    }

    const id = Number(req.query.id);

    if (req.method === 'PUT') {
      const updates = {};
      for (const field of ALLOWED_FIELDS) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, message: 'No updates provided' });
      }
      await updateLesson(id, updates);
      return res.status(200).json({ success: true });
    }

    if (req.method === 'DELETE') {
      await deleteLesson(id);
      return res.status(200).json({ success: true });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Update/delete lesson error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
