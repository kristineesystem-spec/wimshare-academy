import { getCourses, createCourse } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    if (req.method === 'GET') {
      const courses = await getCourses();
      return res.status(200).json({ success: true, courses });
    }

    if (req.method === 'POST') {
      if (!(await isAdminRequest(req))) {
        return res.status(403).json({ success: false, message: 'Only the instructor can create courses' });
      }

      const { title, description, thumbnail, category, level, duration, instructor, isPremium, price, stripePriceId } = req.body;
      if (!title) {
        return res.status(400).json({ success: false, message: 'Title is required' });
      }
      const id = await createCourse({ title, description, thumbnail, category, level, duration, instructor, isPremium, price, stripePriceId });
      return res.status(201).json({ success: true, id });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Fetch courses error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
