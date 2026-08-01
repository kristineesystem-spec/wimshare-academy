import { createLesson } from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';
import { isAdminRequest } from '../../../../lib/requireAdmin';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Only the instructor can add lessons' });
    }

    const moduleId = Number(req.query.id);
    const {
      title, content, videoUrl, pdfUrl, orderIndex,
      framework, practicalExample, template, videoScript, visualDescription,
    } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const id = await createLesson(moduleId, {
      title, content, videoUrl, pdfUrl, orderIndex,
      framework, practicalExample, template, videoScript, visualDescription,
    });
    res.status(201).json({ success: true, id });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
