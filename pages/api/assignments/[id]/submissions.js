import { getSubmissionsForAssignment } from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';
import { isAdminRequest } from '../../../../lib/requireAdmin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Only the instructor can view submissions' });
    }

    const assignmentId = Number(req.query.id);
    const submissions = await getSubmissionsForAssignment(assignmentId);

    res.status(200).json({ success: true, submissions });
  } catch (error) {
    console.error('List submissions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
