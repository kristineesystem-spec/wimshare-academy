import { hashPassword, generateVerificationCode } from '../../../lib/auth';
import { createUser, getUserByEmail, updateUserVerification } from '../../../lib/db/queries';
import { sendVerificationEmail } from '../../../lib/email';
import { initializeDatabase } from '../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const { email, fullName, country, password } = req.body;

    // Validation
    if (!email || !fullName || !country || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    // Check if user already exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Hash password and generate verification code
    const passwordHash = await hashPassword(password);
    const verificationCode = generateVerificationCode();

    // Create user
    const userId = await createUser(email, fullName, country, passwordHash);
    await updateUserVerification(userId, verificationCode);

    // Send verification email
    await sendVerificationEmail(email, verificationCode);

    res.status(201).json({
      success: true,
      message: 'Signup successful. Check your email for verification code.',
      userId,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Server error during signup' });
  }
}
