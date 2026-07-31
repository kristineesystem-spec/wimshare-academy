import { markFeedbackReviewed } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await markFeedbackReviewed(Number(req.query.id));
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Mark feedback reviewed error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
