const { getDb } = require('./db/init');

const POINTS = {
  LESSON_COMPLETE: 10,
  ASSIGNMENT_SUBMIT: 25,
  BADGE_EARNED: 50,
};

async function awardPoints(userId, points) {
  const db = getDb();
  await db.execute({
    sql: 'UPDATE users SET points = points + ? WHERE id = ?',
    args: [points, userId],
  });
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24));
}

async function updateStreak(userId) {
  const db = getDb();
  const result = await db.execute({
    sql: 'SELECT streakDays, lastActivityDate FROM users WHERE id = ?',
    args: [userId],
  });
  const user = result.rows[0];
  if (!user) return;

  const today = todayStr();
  if (user.lastActivityDate === today) return;

  let nextStreak = 1;
  if (user.lastActivityDate && daysBetween(user.lastActivityDate, today) === 1) {
    nextStreak = (Number(user.streakDays) || 0) + 1;
  }

  await db.execute({
    sql: 'UPDATE users SET streakDays = ?, lastActivityDate = ? WHERE id = ?',
    args: [nextStreak, today, userId],
  });
}

async function awardBadge(userId, badgeKey) {
  const db = getDb();
  const badgeResult = await db.execute({ sql: 'SELECT id FROM badges WHERE key = ?', args: [badgeKey] });
  const badge = badgeResult.rows[0];
  if (!badge) return false;

  const existing = await db.execute({
    sql: 'SELECT id FROM user_badges WHERE userId = ? AND badgeId = ?',
    args: [userId, badge.id],
  });
  if (existing.rows[0]) return false;

  await db.execute({
    sql: 'INSERT INTO user_badges (userId, badgeId) VALUES (?, ?)',
    args: [userId, badge.id],
  });
  await awardPoints(userId, POINTS.BADGE_EARNED);
  return true;
}

const CATEGORY_BADGE_MAP = {
  'social media': 'social-media-master',
  marketing: 'social-media-master',
  'content strategy': 'content-strategy-pro',
  content: 'content-strategy-pro',
  'data science': 'analytics-expert',
  analytics: 'analytics-expert',
};

function badgeKeyForCategory(category) {
  if (!category) return null;
  const normalized = category.toLowerCase();
  for (const [needle, key] of Object.entries(CATEGORY_BADGE_MAP)) {
    if (normalized.includes(needle)) return key;
  }
  return null;
}

async function handleCourseCompletion(userId, courseId) {
  const db = getDb();
  const courseResult = await db.execute({ sql: 'SELECT category FROM courses WHERE id = ?', args: [courseId] });
  const enrollmentResult = await db.execute({
    sql: 'SELECT enrolledAt FROM enrollments WHERE userId = ? AND courseId = ?',
    args: [userId, courseId],
  });

  const category = courseResult.rows[0]?.category;
  const enrolledAt = enrollmentResult.rows[0]?.enrolledAt;

  const awarded = [];

  const categoryBadge = badgeKeyForCategory(category);
  if (categoryBadge && (await awardBadge(userId, categoryBadge))) {
    awarded.push(categoryBadge);
  }

  if (enrolledAt && daysBetween(enrolledAt, new Date().toISOString()) <= 7) {
    if (await awardBadge(userId, 'quick-learner')) {
      awarded.push('quick-learner');
    }
  }

  return awarded;
}

async function checkStreakBadge(userId) {
  const db = getDb();
  const result = await db.execute({ sql: 'SELECT streakDays FROM users WHERE id = ?', args: [userId] });
  const streakDays = Number(result.rows[0]?.streakDays) || 0;
  if (streakDays >= 30) {
    return (await awardBadge(userId, 'dedicated-learner')) ? ['dedicated-learner'] : [];
  }
  return [];
}

module.exports = {
  POINTS,
  awardPoints,
  updateStreak,
  awardBadge,
  handleCourseCompletion,
  checkStreakBadge,
};
