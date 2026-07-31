import { getAllUsers } from '../../../lib/db/queries';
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

    const users = await getAllUsers();

    // Convert to CSV
    const headers = ['ID', 'Email', 'Full Name', 'Country', 'Phone', 'Referrer Source', 'Created At', 'Status', 'Deletion Reason'];
    const rows = users.map((user) => [
      user.id,
      user.email,
      user.fullName,
      user.country,
      user.phoneNumber || '',
      user.referrerSource || 'Direct',
      user.createdAt,
      user.deletedAt ? 'Deleted' : 'Active',
      user.deletionReason || '',
    ]);

    const csv =
      [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
    res.status(200).send(csv);
  } catch (error) {
    console.error('Export users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
