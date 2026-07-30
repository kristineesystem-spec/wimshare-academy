import { verifyToken } from '../../../lib/auth';
import { enrollUserInCourse, isUserEnrolled } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

function extractToken(authHeader) {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  return parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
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

    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Course ID required' });
    }

    const alreadyEnrolled = await isUserEnrolled(decoded.userId, courseId);
    if (alreadyEnrolled) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    const enrollmentId = await enrollUserInCourse(decoded.userId, courseId);

    res.status(201).json({
      success: true,
      message: 'Enrolled successfully',
      enrollmentId,
    });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
