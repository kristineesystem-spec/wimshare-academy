import { updateQuote, deleteQuote } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const id = Number(req.query.id);

    if (req.method === 'PUT') {
      await updateQuote(id, req.body);
      return res.status(200).json({ success: true });
    }

    if (req.method === 'DELETE') {
      await deleteQuote(id);
      return res.status(200).json({ success: true });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Update/delete quote error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
