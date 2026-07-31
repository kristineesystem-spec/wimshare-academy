import { verifyToken, extractToken } from '../../../lib/auth';
import { createFeedback, getAllFeedback } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    if (req.method === 'POST') {
      const decoded = verifyToken(extractToken(req.headers.authorization));
      const { rating, comment, leavingReason, contactEmail } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'A rating from 1-5 is required' });
      }

      const id = await createFeedback({
        userId: decoded?.userId || null,
        rating,
        comment,
        leavingReason,
        contactEmail,
      });

      return res.status(201).json({ success: true, id });
    }

    if (req.method === 'GET') {
      if (!(await isAdminRequest(req))) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }
      const feedback = await getAllFeedback();
      return res.status(200).json({ success: true, feedback });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
