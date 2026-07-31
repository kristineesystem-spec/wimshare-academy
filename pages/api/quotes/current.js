import { getDb, initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();
    const db = getDb();

    const result = await db.execute('SELECT * FROM quotes WHERE active = 1 ORDER BY id');
    const quotes = result.rows || [];

    if (quotes.length === 0) {
      return res.status(200).json({ success: true, quote: null });
    }

    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
    );
    const quote = quotes[dayOfYear % quotes.length];

    res.status(200).json({ success: true, quote });
  } catch (error) {
    console.error('Current quote error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
