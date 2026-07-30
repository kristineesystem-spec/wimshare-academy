import { getAllUsers } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const users = await getAllUsers();

    // Convert to CSV
    const headers = ['ID', 'Email', 'Full Name', 'Country', 'Referrer Source', 'Created At'];
    const rows = users.map((user) => [
      user.id,
      user.email,
      user.fullName,
      user.country,
      user.referrerSource || 'Direct',
      user.createdAt,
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
