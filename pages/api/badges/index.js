import { verifyToken, extractToken } from '../../../lib/auth';
import { getAllBadgesWithEarnedStatus } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const badges = await getAllBadgesWithEarnedStatus(decoded.userId);
    res.status(200).json({ success: true, badges });
  } catch (error) {
    console.error('Badges error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
