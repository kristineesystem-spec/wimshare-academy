import { updateModule, deleteModule } from '../../../lib/db/queries';
import { initializeDatabase } from '../../../lib/db/init';
import { isAdminRequest } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  try {
    await initializeDatabase();

    if (!(await isAdminRequest(req))) {
      return res.status(403).json({ success: false, message: 'Only the instructor can manage modules' });
    }

    const id = Number(req.query.id);

    if (req.method === 'PUT') {
      const { title, description, orderIndex } = req.body;
      const updates = {};
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (orderIndex !== undefined) updates.orderIndex = orderIndex;
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, message: 'No updates provided' });
      }
      await updateModule(id, updates);
      return res.status(200).json({ success: true });
    }

    if (req.method === 'DELETE') {
      await deleteModule(id);
      return res.status(200).json({ success: true });
    }

    res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error) {
    console.error('Update/delete module error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
