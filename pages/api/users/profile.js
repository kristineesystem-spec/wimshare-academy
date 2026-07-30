import { verifyToken } from '../../../lib/auth';
import { getUserById, updateUserProfile } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

function extractToken(authHeader) {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  return parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : null;
}

export default async function handler(req, res) {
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

    if (req.method === 'GET') {
      const user = await getUserById(decoded.userId);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      res.status(200).json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          country: user.country,
          nickname: user.nickname,
          profilePhoto: user.profilePhoto,
          coverPhoto: user.coverPhoto,
          theme: user.theme,
          createdAt: user.createdAt,
        },
      });
    } else if (req.method === 'PUT') {
      const { nickname, theme } = req.body;

      const updates = {};
      if (nickname !== undefined) updates.nickname = nickname;
      if (theme !== undefined) updates.theme = theme;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, message: 'No updates provided' });
      }

      await updateUserProfile(decoded.userId, updates);

      const updatedUser = await getUserById(decoded.userId);
      res.status(200).json({
        success: true,
        message: 'Profile updated',
        user: updatedUser,
      });
    } else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
