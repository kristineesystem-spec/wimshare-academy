const { createClient } = require('@libsql/client');
const path = require('path');
const fs = require('fs');

let client = null;

function getDb() {
  if (client) {
    return client;
  }

  const url = process.env.TURSO_DATABASE_URL || `file:${path.join(process.cwd(), 'data', 'academy.db')}`;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (url.startsWith('file:')) {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  client = createClient(authToken ? { url, authToken } : { url });

  return client;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    fullName TEXT NOT NULL,
    country TEXT NOT NULL,
    phoneNumber TEXT,
    password TEXT NOT NULL,
    profilePhoto TEXT,
    coverPhoto TEXT,
    background TEXT,
    nickname TEXT,
    theme TEXT DEFAULT 'soft-pink',
    darkMode INTEGER DEFAULT 0,
    role TEXT DEFAULT 'user',
    points INTEGER DEFAULT 0,
    streakDays INTEGER DEFAULT 0,
    lastActivityDate TEXT,
    lastLoginAt DATETIME,
    deletedAt DATETIME,
    deletionReason TEXT,
    referrerSource TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    category TEXT,
    level TEXT,
    duration INTEGER,
    instructor TEXT,
    isPremium INTEGER DEFAULT 0,
    price REAL DEFAULT 0,
    stripePriceId TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    courseId INTEGER NOT NULL,
    progress INTEGER DEFAULT 0,
    enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(courseId) REFERENCES courses(id)
  )`,
  `CREATE TABLE IF NOT EXISTS modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseId INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    orderIndex INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(courseId) REFERENCES courses(id)
  )`,
  `CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    moduleId INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    framework TEXT,
    practicalExample TEXT,
    template TEXT,
    videoScript TEXT,
    visualDescription TEXT,
    videoUrl TEXT,
    pdfUrl TEXT,
    orderIndex INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(moduleId) REFERENCES modules(id)
  )`,
  `CREATE TABLE IF NOT EXISTS lesson_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    lessonId INTEGER NOT NULL,
    completed BOOLEAN DEFAULT 0,
    completedAt DATETIME,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(lessonId) REFERENCES lessons(id)
  )`,
  `CREATE TABLE IF NOT EXISTS discussions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseId INTEGER NOT NULL,
    lessonId INTEGER,
    userId INTEGER NOT NULL,
    comment TEXT NOT NULL,
    parentCommentId INTEGER,
    isAnswer INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(courseId) REFERENCES courses(id),
    FOREIGN KEY(lessonId) REFERENCES lessons(id),
    FOREIGN KEY(userId) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS mock_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseId INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    isMockClient INTEGER DEFAULT 0,
    dueDate DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(courseId) REFERENCES courses(id)
  )`,
  `CREATE TABLE IF NOT EXISTS assignment_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignmentId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    submissionFile TEXT,
    textResponse TEXT,
    status TEXT DEFAULT 'submitted',
    feedback TEXT,
    grade INTEGER,
    submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    reviewedAt DATETIME,
    FOREIGN KEY(assignmentId) REFERENCES mock_assignments(id),
    FOREIGN KEY(userId) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS user_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    badgeId INTEGER NOT NULL,
    earnedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(badgeId) REFERENCES badges(id),
    UNIQUE(userId, badgeId)
  )`,
  `CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    lessonId INTEGER,
    courseId INTEGER,
    content TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    author TEXT,
    active INTEGER DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    rating INTEGER NOT NULL,
    comment TEXT,
    leavingReason TEXT,
    contactEmail TEXT,
    reviewed INTEGER DEFAULT 0,
    incentiveGiven INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`,
];

const DEFAULT_BADGES = [
  ['social-media-master', 'Social Media Master', 'Completed a social media course', '📱'],
  ['content-strategy-pro', 'Content Strategy Pro', 'Completed a content strategy course', '✍️'],
  ['analytics-expert', 'Analytics Expert', 'Completed an analytics course', '📊'],
  ['quick-learner', 'Quick Learner', 'Completed a course within 7 days', '⚡'],
  ['dedicated-learner', 'Dedicated Learner', 'Kept a 30-day learning streak', '🔥'],
];

const DEFAULT_QUOTE = [
  'The expert in anything was once a beginner.',
  'Helen Hayes',
];

// Columns added after the initial CREATE TABLE shipped - applied via ALTER TABLE
// since IF NOT EXISTS only helps for tables that don't exist yet.
const COLUMN_MIGRATIONS = [
  { table: 'lessons', column: 'framework', type: 'TEXT' },
  { table: 'lessons', column: 'practicalExample', type: 'TEXT' },
  { table: 'lessons', column: 'template', type: 'TEXT' },
  { table: 'lessons', column: 'videoScript', type: 'TEXT' },
  { table: 'lessons', column: 'visualDescription', type: 'TEXT' },
];

let initPromise = null;

async function initializeDatabase() {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const db = getDb();

    for (const statement of SCHEMA_STATEMENTS) {
      await db.execute(statement);
    }

    for (const { table, column, type } of COLUMN_MIGRATIONS) {
      try {
        await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
      } catch (error) {
        if (!/duplicate column name/i.test(error.message)) {
          throw error;
        }
      }
    }

    const badgeCount = await db.execute('SELECT COUNT(*) as total FROM badges');
    if (Number(badgeCount.rows[0].total) === 0) {
      for (const [key, name, description, icon] of DEFAULT_BADGES) {
        await db.execute({
          sql: 'INSERT INTO badges (key, name, description, icon) VALUES (?, ?, ?, ?)',
          args: [key, name, description, icon],
        });
      }
    }

    const quoteCount = await db.execute('SELECT COUNT(*) as total FROM quotes');
    if (Number(quoteCount.rows[0].total) === 0) {
      await db.execute({
        sql: 'INSERT INTO quotes (text, author, active) VALUES (?, ?, 1)',
        args: DEFAULT_QUOTE,
      });
    }
  })();

  return initPromise;
}

module.exports = { getDb, initializeDatabase };
