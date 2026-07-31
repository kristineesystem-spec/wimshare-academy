import { verifyToken, extractToken } from '../../../lib/auth';
import { updateUserProfile } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { parseMultipartForm } from '../../../lib/parseForm';
import { uploadImage } from '../../../lib/storage';

export const config = {
  api: { bodyParser: false },
};

const ALLOWED_FIELDS = {
  profilePhoto: 'profile',
  coverPhoto: 'covers',
  background: 'backgrounds',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const { fields, files, readFileBuffer } = await parseMultipartForm(req);
    const target = fields.target;

    if (!ALLOWED_FIELDS[target]) {
      return res.status(400).json({ success: false, message: 'Invalid upload target' });
    }

    const file = readFileBuffer(files.file);
    if (!file) {
      return res.status(400).json({ success: false, message: 'No file provided' });
    }

    const url = await uploadImage(file.buffer, file.filename, ALLOWED_FIELDS[target]);
    await updateUserProfile(decoded.userId, { [target]: url });

    res.status(200).json({ success: true, url });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
