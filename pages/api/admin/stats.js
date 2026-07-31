import { getTotalSignups, getNewSignupsThisWeek } from '../../../lib/db/queries';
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

    const totalSignups = await getTotalSignups();
    const newSignupsThisWeek = await getNewSignupsThisWeek();

    res.status(200).json({
      totalSignups,
      newSignupsThisWeek,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
