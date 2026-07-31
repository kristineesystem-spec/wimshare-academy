import { verifyToken, extractToken } from '../../lib/auth';
import { getAnalyticsForUser, getUserBadgesPublic } from '../../lib/db/queries';
import { initializeDatabase } from '../../lib/db/init';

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

    const analytics = await getAnalyticsForUser(decoded.userId);
    const badges = await getUserBadgesPublic(decoded.userId);

    res.status(200).json({ success: true, analytics, badges });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
