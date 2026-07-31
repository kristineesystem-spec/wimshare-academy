import { verifyToken, extractToken } from '../../../lib/auth';
import { getUserById, updateUserProfile } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

const PUBLIC_FIELDS = [
  'id', 'email', 'fullName', 'country', 'phoneNumber', 'nickname',
  'profilePhoto', 'coverPhoto', 'background', 'theme', 'darkMode',
  'role', 'points', 'streakDays', 'createdAt',
];

function toPublicUser(user) {
  const publicUser = {};
  for (const field of PUBLIC_FIELDS) {
    publicUser[field] = user[field];
  }
  return publicUser;
}

const EDITABLE_FIELDS = ['nickname', 'theme', 'darkMode', 'fullName', 'phoneNumber', 'country', 'background'];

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

      res.status(200).json({ success: true, user: toPublicUser(user) });
    } else if (req.method === 'PUT') {
      const updates = {};
      for (const field of EDITABLE_FIELDS) {
        if (req.body[field] !== undefined) {
          updates[field] = field === 'darkMode' ? (req.body[field] ? 1 : 0) : req.body[field];
        }
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, message: 'No updates provided' });
      }

      await updateUserProfile(decoded.userId, updates);

      const updatedUser = await getUserById(decoded.userId);
      res.status(200).json({
        success: true,
        message: 'Profile updated',
        user: toPublicUser(updatedUser),
      });
    } else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
