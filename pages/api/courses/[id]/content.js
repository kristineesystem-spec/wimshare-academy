import { verifyToken, extractToken } from '../../../../lib/auth';
import {
  getCourseById,
  getModulesByCourse,
  getLessonsByModule,
  getLessonProgressForUser,
  getEnrollment,
} from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await initializeDatabase();

    const token = extractToken(req.headers.authorization);
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const courseId = Number(req.query.id);
    const course = await getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const modules = await getModulesByCourse(courseId);
    const modulesWithLessons = [];
    let allLessonIds = [];
    for (const mod of modules) {
      const lessons = await getLessonsByModule(mod.id);
      allLessonIds = allLessonIds.concat(lessons.map((l) => l.id));
      modulesWithLessons.push({ ...mod, lessons });
    }

    const progress = decoded.userId ? await getLessonProgressForUser(decoded.userId, allLessonIds) : {};
    const enrollment = decoded.userId ? await getEnrollment(decoded.userId, courseId) : null;

    res.status(200).json({ success: true, course, modules: modulesWithLessons, progress, enrollment });
  } catch (error) {
    console.error('Course content error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
