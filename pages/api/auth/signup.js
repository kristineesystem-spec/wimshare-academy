import { hashPassword } from '../../../lib/auth';
import { createUser, getUserByEmail } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const { email, fullName, country, password, phoneNumber } = req.body;

    if (!email || !fullName || !country || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const passwordHash = await hashPassword(password);
    const userId = await createUser(email, fullName, country, passwordHash, phoneNumber || null);

    res.status(201).json({
      success: true,
      message: 'Signup successful! You can now log in.',
      userId,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Server error during signup' });
  }
}
