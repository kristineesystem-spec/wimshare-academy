import { verifyToken, extractToken } from '../../../../lib/auth';
import {
  markLessonComplete,
  getLessonCourseId,
  getAllLessonIdsForCourse,
  getLessonProgressForUser,
  updateEnrollmentProgress,
  isUserEnrolled,
} from '../../../../lib/db/queries';
import { initializeDatabase } from '../../../../lib/db/init';
import { awardPoints, updateStreak, handleCourseCompletion, checkStreakBadge, POINTS } from '../../../../lib/gamification';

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

    const lessonId = Number(req.query.id);
    const courseId = await getLessonCourseId(lessonId);
    if (!courseId) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }

    const enrolled = await isUserEnrolled(decoded.userId, courseId);
    if (!enrolled) {
      return res.status(403).json({ success: false, message: 'You must be enrolled in this course' });
    }

    await markLessonComplete(decoded.userId, lessonId);
    await awardPoints(decoded.userId, POINTS.LESSON_COMPLETE);
    await updateStreak(decoded.userId);

    const allLessonIds = await getAllLessonIdsForCourse(courseId);
    const progressMap = await getLessonProgressForUser(decoded.userId, allLessonIds);
    const completedCount = Object.values(progressMap).filter(Boolean).length;
    const progressPercent = allLessonIds.length ? Math.round((completedCount / allLessonIds.length) * 100) : 0;

    await updateEnrollmentProgress(decoded.userId, courseId, progressPercent);

    let badgesEarned = [];
    if (progressPercent >= 100) {
      badgesEarned = await handleCourseCompletion(decoded.userId, courseId);
    }
    badgesEarned = badgesEarned.concat(await checkStreakBadge(decoded.userId));

    res.status(200).json({ success: true, progress: progressPercent, badgesEarned });
  } catch (error) {
    console.error('Complete lesson error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
