import { verifyToken, extractToken } from '../../../../lib/auth';
import { getAssignmentById, upsertSubmission } from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';
import { parseMultipartForm } from '../../../../lib/parseForm';
import { uploadImage } from '../../../../lib/storage';
import { awardPoints, POINTS } from '../../../../lib/gamification';

export const config = {
  api: { bodyParser: false },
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

    const assignmentId = Number(req.query.id);
    const assignment = await getAssignmentById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const { fields, files, readFileBuffer } = await parseMultipartForm(req);

    let submissionFile = null;
    const file = readFileBuffer(files.file);
    if (file) {
      submissionFile = await uploadImage(file.buffer, file.filename, 'submissions');
    }

    const textResponse = fields.textResponse || null;
    if (!submissionFile && !textResponse) {
      return res.status(400).json({ success: false, message: 'Provide a file or a text response' });
    }

    await upsertSubmission(assignmentId, decoded.userId, { submissionFile, textResponse });
    await awardPoints(decoded.userId, POINTS.ASSIGNMENT_SUBMIT);

    res.status(200).json({ success: true, message: 'Submission received' });
  } catch (error) {
    console.error('Submit assignment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
