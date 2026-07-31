import { getNewUsersThisWeek } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  if (!(await isAdminRequest(req))) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  try {
    await initializeDatabase();

    const users = await getNewUsersThisWeek();

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('New users this week error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
