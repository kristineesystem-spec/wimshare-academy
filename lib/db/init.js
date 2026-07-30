const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(process.cwd(), 'data', 'academy.db');

let db = null;

function getDb() {
  if (db) {
    return db;
  }

  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Database connection error:', err);
    }
  });

  return db;
}

function initializeDatabase() {
  const db = getDb();

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          fullName TEXT NOT NULL,
          country TEXT NOT NULL,
          password TEXT NOT NULL,
          profilePhoto TEXT,
          coverPhoto TEXT,
          nickname TEXT,
          theme TEXT DEFAULT 'light',
          emailVerified BOOLEAN DEFAULT 0,
          verificationCode TEXT,
          referrerSource TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating users table:', err);
        }
      });

      // Courses table
      db.run(`
        CREATE TABLE IF NOT EXISTS courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          thumbnail TEXT,
          category TEXT,
          level TEXT,
          duration INTEGER,
          instructor TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating courses table:', err);
        }
      });

      // Enrollments table
      db.run(`
        CREATE TABLE IF NOT EXISTS enrollments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          courseId INTEGER NOT NULL,
          progress INTEGER DEFAULT 0,
          enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(userId) REFERENCES users(id),
          FOREIGN KEY(courseId) REFERENCES courses(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating enrollments table:', err);
        }
      });

      // Modules table
      db.run(`
        CREATE TABLE IF NOT EXISTS modules (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          courseId INTEGER NOT NULL,
          title TEXT NOT NULL,
          description TEXT,
          orderIndex INTEGER,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(courseId) REFERENCES courses(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating modules table:', err);
        }
      });

      // Lessons table
      db.run(`
        CREATE TABLE IF NOT EXISTS lessons (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          moduleId INTEGER NOT NULL,
          title TEXT NOT NULL,
          content TEXT,
          videoUrl TEXT,
          pdfUrl TEXT,
          orderIndex INTEGER,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(moduleId) REFERENCES modules(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating lessons table:', err);
        }
      });

      // Lesson Progress table
      db.run(`
        CREATE TABLE IF NOT EXISTS lesson_progress (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          lessonId INTEGER NOT NULL,
          completed BOOLEAN DEFAULT 0,
          completedAt DATETIME,
          FOREIGN KEY(userId) REFERENCES users(id),
          FOREIGN KEY(lessonId) REFERENCES lessons(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating lesson_progress table:', err);
        }
      });

      // Discussions table
      db.run(`
        CREATE TABLE IF NOT EXISTS discussions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          lessonId INTEGER NOT NULL,
          userId INTEGER NOT NULL,
          comment TEXT NOT NULL,
          parentCommentId INTEGER,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(lessonId) REFERENCES lessons(id),
          FOREIGN KEY(userId) REFERENCES users(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating discussions table:', err);
        }
      });

      // Mock Assignments table
      db.run(`
        CREATE TABLE IF NOT EXISTS mock_assignments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          courseId INTEGER NOT NULL,
          title TEXT NOT NULL,
          description TEXT,
          dueDate DATETIME,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(courseId) REFERENCES courses(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating mock_assignments table:', err);
        }
      });

      // Assignment Submissions table
      db.run(`
        CREATE TABLE IF NOT EXISTS assignment_submissions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          assignmentId INTEGER NOT NULL,
          userId INTEGER NOT NULL,
          submissionFile TEXT,
          feedback TEXT,
          grade INTEGER,
          submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(assignmentId) REFERENCES mock_assignments(id),
          FOREIGN KEY(userId) REFERENCES users(id)
        )
      `, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating assignment_submissions table:', err);
        }
        resolve();
      });
    });
  });
}

module.exports = { getDb, initializeDatabase };
