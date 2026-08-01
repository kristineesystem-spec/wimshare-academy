const { getDb } = require('./init');

function toNumber(value) {
  return value === null || value === undefined ? value : Number(value);
}

async function run(sql, args = []) {
  const db = getDb();
  return db.execute({ sql, args });
}

// User queries
const createUser = async (email, fullName, country, passwordHash, phoneNumber = null, referrerSource = null) => {
  const result = await run(
    'INSERT INTO users (email, fullName, country, password, phoneNumber, referrerSource) VALUES (?, ?, ?, ?, ?, ?)',
    [email, fullName, country, passwordHash, phoneNumber, referrerSource]
  );
  return toNumber(result.lastInsertRowid);
};

const getUserByEmail = async (email) => {
  const result = await run('SELECT * FROM users WHERE email = ? AND deletedAt IS NULL', [email]);
  return result.rows[0] || null;
};

const getUserById = async (id) => {
  const result = await run('SELECT * FROM users WHERE id = ?', [id]);
  return result.rows[0] || null;
};

const updateLastLogin = async (userId) => {
  await run('UPDATE users SET lastLoginAt = CURRENT_TIMESTAMP WHERE id = ?', [userId]);
};

const updateUserProfile = async (userId, updates) => {
  const fields = Object.keys(updates)
    .map((key) => `${key} = ?`)
    .join(', ');
  const values = Object.values(updates);
  values.push(userId);

  await run(`UPDATE users SET ${fields}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`, values);
  return true;
};

const updateUserPassword = async (userId, newPasswordHash) => {
  await run('UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [newPasswordHash, userId]);
  return true;
};

const softDeleteUser = async (userId, reason) => {
  await run('UPDATE users SET deletedAt = CURRENT_TIMESTAMP, deletionReason = ? WHERE id = ?', [reason || null, userId]);
  return true;
};

// Course queries
const getCourses = async () => {
  const result = await run('SELECT * FROM courses ORDER BY id');
  return result.rows || [];
};

const getCourseById = async (id) => {
  const result = await run('SELECT * FROM courses WHERE id = ?', [id]);
  return result.rows[0] || null;
};

const createCourse = async (courseData) => {
  const { title, description, thumbnail, category, level, duration, instructor, isPremium, price, stripePriceId } = courseData;
  const result = await run(
    'INSERT INTO courses (title, description, thumbnail, category, level, duration, instructor, isPremium, price, stripePriceId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [title, description || null, thumbnail || null, category || null, level || null, duration || 0, instructor || null, isPremium ? 1 : 0, price || 0, stripePriceId || null]
  );
  return toNumber(result.lastInsertRowid);
};

const updateCourse = async (id, updates) => {
  const fields = Object.keys(updates)
    .map((key) => `${key} = ?`)
    .join(', ');
  const values = Object.values(updates);
  values.push(id);
  await run(`UPDATE courses SET ${fields} WHERE id = ?`, values);
  return true;
};

const deleteCourse = async (id) => {
  await run('DELETE FROM courses WHERE id = ?', [id]);
  return true;
};

// Enrollment queries
const enrollUserInCourse = async (userId, courseId) => {
  const result = await run(
    'INSERT INTO enrollments (userId, courseId, progress) VALUES (?, ?, 0)',
    [userId, courseId]
  );
  return toNumber(result.lastInsertRowid);
};

const getUserEnrollments = async (userId) => {
  const result = await run(
    `SELECT c.*, e.id AS enrollmentId, e.progress, e.enrolledAt FROM enrollments e
     JOIN courses c ON e.courseId = c.id
     WHERE e.userId = ?`,
    [userId]
  );
  return result.rows || [];
};

const isUserEnrolled = async (userId, courseId) => {
  const result = await run('SELECT * FROM enrollments WHERE userId = ? AND courseId = ?', [userId, courseId]);
  return !!result.rows[0];
};

// Module queries
const getModulesByCourse = async (courseId) => {
  const result = await run('SELECT * FROM modules WHERE courseId = ? ORDER BY orderIndex', [courseId]);
  return result.rows || [];
};

const createModule = async (courseId, title, description, orderIndex) => {
  const result = await run(
    'INSERT INTO modules (courseId, title, description, orderIndex) VALUES (?, ?, ?, ?)',
    [courseId, title, description || null, orderIndex || 0]
  );
  return toNumber(result.lastInsertRowid);
};

// Lesson queries
const getLessonsByModule = async (moduleId) => {
  const result = await run('SELECT * FROM lessons WHERE moduleId = ? ORDER BY orderIndex', [moduleId]);
  return result.rows || [];
};

const getLessonById = async (id) => {
  const result = await run('SELECT * FROM lessons WHERE id = ?', [id]);
  return result.rows[0] || null;
};

const createLesson = async (moduleId, lessonData) => {
  const {
    title, content, videoUrl, pdfUrl, orderIndex,
    framework, practicalExample, template, videoScript, visualDescription,
  } = lessonData;
  const result = await run(
    `INSERT INTO lessons
     (moduleId, title, content, videoUrl, pdfUrl, orderIndex, framework, practicalExample, template, videoScript, visualDescription)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      moduleId, title, content || null, videoUrl || null, pdfUrl || null, orderIndex || 0,
      framework || null, practicalExample || null, template || null, videoScript || null, visualDescription || null,
    ]
  );
  return toNumber(result.lastInsertRowid);
};

const updateLesson = async (id, updates) => {
  const fields = Object.keys(updates).map((key) => `${key} = ?`).join(', ');
  const values = Object.values(updates);
  values.push(id);
  await run(`UPDATE lessons SET ${fields} WHERE id = ?`, values);
  return true;
};

const deleteLesson = async (id) => {
  await run('DELETE FROM lesson_progress WHERE lessonId = ?', [id]);
  await run('DELETE FROM lessons WHERE id = ?', [id]);
  return true;
};

const updateModule = async (id, updates) => {
  const fields = Object.keys(updates).map((key) => `${key} = ?`).join(', ');
  const values = Object.values(updates);
  values.push(id);
  await run(`UPDATE modules SET ${fields} WHERE id = ?`, values);
  return true;
};

const deleteModule = async (id) => {
  const lessons = await run('SELECT id FROM lessons WHERE moduleId = ?', [id]);
  for (const lesson of lessons.rows) {
    await run('DELETE FROM lesson_progress WHERE lessonId = ?', [lesson.id]);
  }
  await run('DELETE FROM lessons WHERE moduleId = ?', [id]);
  await run('DELETE FROM modules WHERE id = ?', [id]);
  return true;
};

// Admin queries
const getAllUsers = async () => {
  const result = await run(
    `SELECT id, email, fullName, country, phoneNumber, referrerSource, role, createdAt, lastLoginAt, deletedAt, deletionReason
     FROM users ORDER BY createdAt DESC`
  );
  return result.rows || [];
};

const getNewUsersThisWeek = async () => {
  const result = await run(
    `SELECT id, email, fullName, country, phoneNumber, referrerSource, createdAt FROM users
     WHERE createdAt >= datetime('now', '-7 days') AND deletedAt IS NULL
     ORDER BY createdAt DESC`
  );
  return result.rows || [];
};

const getTotalSignups = async () => {
  const result = await run('SELECT COUNT(*) as total FROM users WHERE deletedAt IS NULL');
  return toNumber(result.rows[0]?.total) || 0;
};

const getNewSignupsThisWeek = async () => {
  const result = await run(
    `SELECT COUNT(*) as total FROM users WHERE createdAt >= datetime('now', '-7 days') AND deletedAt IS NULL`
  );
  return toNumber(result.rows[0]?.total) || 0;
};

// Lesson progress / enrollment progress
const getLessonProgressForUser = async (userId, lessonIds) => {
  if (!lessonIds.length) return {};
  const placeholders = lessonIds.map(() => '?').join(', ');
  const result = await run(
    `SELECT lessonId, completed FROM lesson_progress WHERE userId = ? AND lessonId IN (${placeholders})`,
    [userId, ...lessonIds]
  );
  const map = {};
  for (const row of result.rows) {
    map[row.lessonId] = !!row.completed;
  }
  return map;
};

const markLessonComplete = async (userId, lessonId) => {
  const existing = await run('SELECT id FROM lesson_progress WHERE userId = ? AND lessonId = ?', [userId, lessonId]);
  if (existing.rows[0]) {
    await run('UPDATE lesson_progress SET completed = 1, completedAt = CURRENT_TIMESTAMP WHERE id = ?', [existing.rows[0].id]);
  } else {
    await run(
      'INSERT INTO lesson_progress (userId, lessonId, completed, completedAt) VALUES (?, ?, 1, CURRENT_TIMESTAMP)',
      [userId, lessonId]
    );
  }
  return true;
};

const updateEnrollmentProgress = async (userId, courseId, progress) => {
  await run('UPDATE enrollments SET progress = ? WHERE userId = ? AND courseId = ?', [progress, userId, courseId]);
  return true;
};

const getEnrollment = async (userId, courseId) => {
  const result = await run('SELECT * FROM enrollments WHERE userId = ? AND courseId = ?', [userId, courseId]);
  return result.rows[0] || null;
};

const getLessonCourseId = async (lessonId) => {
  const result = await run(
    'SELECT m.courseId as courseId FROM lessons l JOIN modules m ON l.moduleId = m.id WHERE l.id = ?',
    [lessonId]
  );
  return result.rows[0]?.courseId || null;
};

const getAllLessonIdsForCourse = async (courseId) => {
  const result = await run(
    'SELECT l.id as id FROM lessons l JOIN modules m ON l.moduleId = m.id WHERE m.courseId = ?',
    [courseId]
  );
  return (result.rows || []).map((r) => r.id);
};

// Discussions
const getDiscussionsByCourse = async (courseId) => {
  const result = await run(
    `SELECT d.*, u.fullName, u.nickname, u.role FROM discussions d
     JOIN users u ON d.userId = u.id
     WHERE d.courseId = ? ORDER BY d.createdAt ASC`,
    [courseId]
  );
  return result.rows || [];
};

const createDiscussion = async (courseId, lessonId, userId, comment, parentCommentId) => {
  const result = await run(
    'INSERT INTO discussions (courseId, lessonId, userId, comment, parentCommentId) VALUES (?, ?, ?, ?, ?)',
    [courseId, lessonId || null, userId, comment, parentCommentId || null]
  );
  return toNumber(result.lastInsertRowid);
};

const setDiscussionAnswer = async (discussionId, isAnswer) => {
  await run('UPDATE discussions SET isAnswer = ? WHERE id = ?', [isAnswer ? 1 : 0, discussionId]);
  return true;
};

// Notes
const getNotesByUser = async (userId, courseId) => {
  const sql = courseId
    ? 'SELECT * FROM notes WHERE userId = ? AND courseId = ? ORDER BY updatedAt DESC'
    : 'SELECT * FROM notes WHERE userId = ? ORDER BY updatedAt DESC';
  const args = courseId ? [userId, courseId] : [userId];
  const result = await run(sql, args);
  return result.rows || [];
};

const createNote = async (userId, courseId, lessonId, content) => {
  const result = await run(
    'INSERT INTO notes (userId, courseId, lessonId, content) VALUES (?, ?, ?, ?)',
    [userId, courseId || null, lessonId || null, content]
  );
  return toNumber(result.lastInsertRowid);
};

const updateNote = async (noteId, userId, content) => {
  await run(
    'UPDATE notes SET content = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
    [content, noteId, userId]
  );
  return true;
};

const deleteNote = async (noteId, userId) => {
  await run('DELETE FROM notes WHERE id = ? AND userId = ?', [noteId, userId]);
  return true;
};

// Assignments (shared by course assignments and mock client scenarios)
const getAssignments = async ({ isMockClient, courseId } = {}) => {
  const clauses = [];
  const args = [];
  if (isMockClient !== undefined) {
    clauses.push('isMockClient = ?');
    args.push(isMockClient ? 1 : 0);
  }
  if (courseId !== undefined) {
    clauses.push('courseId = ?');
    args.push(courseId);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const result = await run(`SELECT * FROM mock_assignments ${where} ORDER BY createdAt DESC`, args);
  return result.rows || [];
};

const getAssignmentById = async (id) => {
  const result = await run('SELECT * FROM mock_assignments WHERE id = ?', [id]);
  return result.rows[0] || null;
};

const createAssignment = async ({ courseId, title, description, isMockClient, dueDate }) => {
  const result = await run(
    'INSERT INTO mock_assignments (courseId, title, description, isMockClient, dueDate) VALUES (?, ?, ?, ?, ?)',
    [courseId || null, title, description || null, isMockClient ? 1 : 0, dueDate || null]
  );
  return toNumber(result.lastInsertRowid);
};

const getSubmissionForUser = async (assignmentId, userId) => {
  const result = await run(
    'SELECT * FROM assignment_submissions WHERE assignmentId = ? AND userId = ?',
    [assignmentId, userId]
  );
  return result.rows[0] || null;
};

const upsertSubmission = async (assignmentId, userId, { submissionFile, textResponse }) => {
  const existing = await getSubmissionForUser(assignmentId, userId);
  if (existing) {
    await run(
      `UPDATE assignment_submissions
       SET submissionFile = ?, textResponse = ?, status = 'submitted', submittedAt = CURRENT_TIMESTAMP, feedback = NULL, grade = NULL, reviewedAt = NULL
       WHERE id = ?`,
      [submissionFile || null, textResponse || null, existing.id]
    );
    return existing.id;
  }
  const result = await run(
    'INSERT INTO assignment_submissions (assignmentId, userId, submissionFile, textResponse, status) VALUES (?, ?, ?, ?, ?)',
    [assignmentId, userId, submissionFile || null, textResponse || null, 'submitted']
  );
  return toNumber(result.lastInsertRowid);
};

const getSubmissionsForAssignment = async (assignmentId) => {
  const result = await run(
    `SELECT s.*, u.fullName, u.nickname, u.email FROM assignment_submissions s
     JOIN users u ON s.userId = u.id
     WHERE s.assignmentId = ? ORDER BY s.submittedAt DESC`,
    [assignmentId]
  );
  return result.rows || [];
};

const reviewSubmission = async (submissionId, { feedback, grade, status }) => {
  await run(
    `UPDATE assignment_submissions
     SET feedback = ?, grade = ?, status = ?, reviewedAt = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [feedback || null, grade ?? null, status || 'reviewed', submissionId]
  );
  return true;
};

// Badges & gamification
const getAllBadgesWithEarnedStatus = async (userId) => {
  const result = await run(
    `SELECT b.*, ub.earnedAt FROM badges b
     LEFT JOIN user_badges ub ON ub.badgeId = b.id AND ub.userId = ?
     ORDER BY b.id`,
    [userId]
  );
  return result.rows || [];
};

const getUserBadgesPublic = async (userId) => {
  const result = await run(
    `SELECT b.key, b.name, b.description, b.icon, ub.earnedAt FROM user_badges ub
     JOIN badges b ON ub.badgeId = b.id
     WHERE ub.userId = ? ORDER BY ub.earnedAt DESC`,
    [userId]
  );
  return result.rows || [];
};

const getLeaderboard = async (limit = 10) => {
  const result = await run(
    `SELECT id, fullName, nickname, points, streakDays FROM users
     WHERE deletedAt IS NULL ORDER BY points DESC LIMIT ?`,
    [limit]
  );
  return result.rows || [];
};

// Analytics
const getAnalyticsForUser = async (userId) => {
  const enrollments = await run(
    'SELECT progress, duration, courseId FROM enrollments e JOIN courses c ON e.courseId = c.id WHERE e.userId = ?',
    [userId]
  );
  const rows = enrollments.rows || [];

  const coursesCompleted = rows.filter((r) => r.progress >= 100).length;
  const coursesInProgress = rows.filter((r) => r.progress > 0 && r.progress < 100).length;
  const avgCompletion = rows.length
    ? Math.round(rows.reduce((sum, r) => sum + r.progress, 0) / rows.length)
    : 0;
  const estimatedHours = rows.reduce((sum, r) => sum + ((r.duration || 0) * r.progress) / 100, 0);

  const lessonCompletions = await run(
    'SELECT COUNT(*) as total FROM lesson_progress WHERE userId = ? AND completed = 1',
    [userId]
  );

  const weeklyActivity = await run(
    `SELECT date(completedAt) as day, COUNT(*) as total FROM lesson_progress
     WHERE userId = ? AND completed = 1 AND completedAt >= datetime('now', '-7 days')
     GROUP BY day ORDER BY day`,
    [userId]
  );

  return {
    coursesCompleted,
    coursesInProgress,
    avgCompletion,
    estimatedHours: Math.round(estimatedHours * 10) / 10,
    lessonsCompleted: toNumber(lessonCompletions.rows[0]?.total) || 0,
    weeklyActivity: weeklyActivity.rows || [],
    lowProgressCourses: rows.filter((r) => r.progress > 0 && r.progress < 50).length,
  };
};

// Feedback
const createFeedback = async ({ userId, rating, comment, leavingReason, contactEmail }) => {
  const result = await run(
    `INSERT INTO feedback (userId, rating, comment, leavingReason, contactEmail, incentiveGiven)
     VALUES (?, ?, ?, ?, ?, 1)`,
    [userId || null, rating, comment || null, leavingReason || null, contactEmail || null]
  );
  return toNumber(result.lastInsertRowid);
};

const getAllFeedback = async () => {
  const result = await run(
    `SELECT f.*, u.fullName, u.email as userEmail FROM feedback f
     LEFT JOIN users u ON f.userId = u.id
     ORDER BY f.createdAt DESC`
  );
  return result.rows || [];
};

const markFeedbackReviewed = async (id) => {
  await run('UPDATE feedback SET reviewed = 1 WHERE id = ?', [id]);
  return true;
};

// Quotes
const getAllQuotes = async () => {
  const result = await run('SELECT * FROM quotes ORDER BY createdAt DESC');
  return result.rows || [];
};

const createQuote = async (text, author) => {
  const result = await run('INSERT INTO quotes (text, author, active) VALUES (?, ?, 1)', [text, author || null]);
  return toNumber(result.lastInsertRowid);
};

const updateQuote = async (id, updates) => {
  const fields = Object.keys(updates).map((key) => `${key} = ?`).join(', ');
  const values = Object.values(updates);
  values.push(id);
  await run(`UPDATE quotes SET ${fields} WHERE id = ?`, values);
  return true;
};

const deleteQuote = async (id) => {
  await run('DELETE FROM quotes WHERE id = ?', [id]);
  return true;
};

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  updateLastLogin,
  updateUserProfile,
  updateUserPassword,
  softDeleteUser,
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollUserInCourse,
  getUserEnrollments,
  isUserEnrolled,
  getModulesByCourse,
  createModule,
  getLessonsByModule,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
  updateModule,
  deleteModule,
  getAllUsers,
  getNewUsersThisWeek,
  getTotalSignups,
  getNewSignupsThisWeek,
  getLessonProgressForUser,
  markLessonComplete,
  updateEnrollmentProgress,
  getEnrollment,
  getLessonCourseId,
  getAllLessonIdsForCourse,
  getDiscussionsByCourse,
  createDiscussion,
  setDiscussionAnswer,
  getNotesByUser,
  createNote,
  updateNote,
  deleteNote,
  getAssignments,
  getAssignmentById,
  createAssignment,
  getSubmissionForUser,
  upsertSubmission,
  getSubmissionsForAssignment,
  reviewSubmission,
  getAllBadgesWithEarnedStatus,
  getUserBadgesPublic,
  getLeaderboard,
  getAnalyticsForUser,
  createFeedback,
  getAllFeedback,
  markFeedbackReviewed,
  getAllQuotes,
  createQuote,
  updateQuote,
  deleteQuote,
};
