import { setDiscussionAnswer } from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';
import { isAdminRequest } from '../../../../lib/requireAdmin';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Only the instructor can mark answers' });
    }

    const discussionId = Number(req.query.id);
    const { isAnswer } = req.body;
    await setDiscussionAnswer(discussionId, isAnswer !== false);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Mark answer error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
