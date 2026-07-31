import { getAllQuotes, createQuote } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (req.method === 'GET') {
      const quotes = await getAllQuotes();
      return res.status(200).json({ success: true, quotes });
    }

    if (req.method === 'POST') {
      const { text, author } = req.body;
      if (!text) {
        return res.status(400).json({ success: false, message: 'Quote text is required' });
      }
      const id = await createQuote(text, author);
      return res.status(201).json({ success: true, id });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Quotes error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
