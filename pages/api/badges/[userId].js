import { getUserById, getUserBadgesPublic } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const userId = Number(req.query.userId);
    const user = await getUserById(userId);
    if (!user || user.deletedAt) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const badges = await getUserBadgesPublic(userId);

    res.status(200).json({
      success: true,
      user: { fullName: user.fullName, nickname: user.nickname },
      badges,
    });
  } catch (error) {
    console.error('Public badges error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
