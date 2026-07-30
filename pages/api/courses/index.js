import { getCourses } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const courses = await getCourses();

    res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    console.error('Fetch courses error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
