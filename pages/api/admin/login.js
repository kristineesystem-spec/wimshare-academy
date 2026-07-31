import { generateAdminToken } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  if (!password || password !== adminPassword) {
    return res.status(401).json({ success: false, message: 'Incorrect password' });
  }

  const token = generateAdminToken();
  res.status(200).json({ success: true, token });
}
