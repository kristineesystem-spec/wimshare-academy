import { verifyToken, extractToken } from '../../../lib/auth';
import { getUserEnrollments } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const courses = await getUserEnrollments(decoded.userId);

    res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    console.error('Fetch enrolled courses error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
