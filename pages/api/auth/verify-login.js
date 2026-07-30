import { generateToken } from '../../../lib/auth';
import { getUserByEmail, verifyUserEmail } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const { email, verificationCode } = req.body;

    if (!email || !verificationCode) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.verificationCode !== verificationCode) {
      return res.status(400).json({ success: false, message: 'Invalid verification code' });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      userId: user.id,
    });
  } catch (error) {
    console.error('Login verification error:', error);
    res.status(500).json({ success: false, message: 'Server error during verification' });
  }
}
