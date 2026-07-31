import { verifyToken, extractToken } from '../../../../lib/auth';
import { getDiscussionsByCourse, createDiscussion } from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const courseId = Number(req.query.id);

    if (req.method === 'GET') {
      const discussions = await getDiscussionsByCourse(courseId);
      return res.status(200).json({ success: true, discussions });
    }

    if (req.method === 'POST') {
      const { comment, lessonId, parentCommentId } = req.body;
      if (!comment || !comment.trim()) {
        return res.status(400).json({ success: false, message: 'Comment cannot be empty' });
      }
      const id = await createDiscussion(courseId, lessonId || null, decoded.userId, comment.trim(), parentCommentId || null);
      const discussions = await getDiscussionsByCourse(courseId);
      return res.status(201).json({ success: true, id, discussions });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Discussions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
