const { getDb } = require('./init');

// User queries
export const createUser = (email, fullName, country, passwordHash, referrerSource = null) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.run(
      'INSERT INTO users (email, fullName, country, password, referrerSource) VALUES (?, ?, ?, ?, ?)',
      [email, fullName, country, passwordHash, referrerSource],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

export const getUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const updateUserVerification = (userId, verificationCode) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.run(
      'UPDATE users SET verificationCode = ?, emailVerified = 0 WHERE id = ?',
      [verificationCode, userId],
      (err) => {
        if (err) reject(err);
        else resolve(true);
      }
    );
  });
};

export const verifyUserEmail = (userId) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.run(
      'UPDATE users SET emailVerified = 1, verificationCode = NULL WHERE id = ?',
      [userId],
      (err) => {
        if (err) reject(err);
        else resolve(true);
      }
    );
  });
};

export const updateUserProfile = (userId, updates) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    const fields = Object.keys(updates)
      .map((key) => `${key} = ?`)
      .join(', ');
    const values = Object.values(updates);
    values.push(userId);

    db.run(
      `UPDATE users SET ${fields}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      values,
      (err) => {
        if (err) reject(err);
        else resolve(true);
      }
    );
  });
};

export const updateUserPassword = (userId, newPasswordHash) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.run(
      'UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [newPasswordHash, userId],
      (err) => {
        if (err) reject(err);
        else resolve(true);
      }
    );
  });
};

// Course queries
export const getCourses = () => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.all('SELECT * FROM courses ORDER BY id', (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

export const getCourseById = (id) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const createCourse = (courseData) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    const { title, description, thumbnail, category, level, duration, instructor } = courseData;
    db.run(
      'INSERT INTO courses (title, description, thumbnail, category, level, duration, instructor) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, thumbnail, category, level, duration, instructor],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

// Enrollment queries
export const enrollUserInCourse = (userId, courseId) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.run(
      'INSERT INTO enrollments (userId, courseId, progress) VALUES (?, ?, 0)',
      [userId, courseId],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

export const getUserEnrollments = (userId) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.all(
      `SELECT e.id, e.progress, e.enrolledAt, c.* FROM enrollments e 
       JOIN courses c ON e.courseId = c.id 
       WHERE e.userId = ?`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
};

export const isUserEnrolled = (userId, courseId) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get(
      'SELECT * FROM enrollments WHERE userId = ? AND courseId = ?',
      [userId, courseId],
      (err, row) => {
        if (err) reject(err);
        else resolve(!!row);
      }
    );
  });
};

// Module queries
export const getModulesByCourse = (courseId) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.all(
      'SELECT * FROM modules WHERE courseId = ? ORDER BY orderIndex',
      [courseId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
};

// Lesson queries
export const getLessonsByModule = (moduleId) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.all(
      'SELECT * FROM lessons WHERE moduleId = ? ORDER BY orderIndex',
      [moduleId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
};

export const getLessonById = (id) => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get('SELECT * FROM lessons WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Admin queries
export const getAllUsers = () => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.all('SELECT id, email, fullName, country, referrerSource, createdAt FROM users ORDER BY createdAt DESC', (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

export const getNewUsersThisWeek = () => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.all(
      `SELECT id, email, fullName, country, referrerSource, createdAt FROM users 
       WHERE createdAt >= datetime('now', '-7 days') 
       ORDER BY createdAt DESC`,
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
};

export const getTotalSignups = () => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get('SELECT COUNT(*) as total FROM users', (err, row) => {
      if (err) reject(err);
      else resolve(row?.total || 0);
    });
  });
};

export const getNewSignupsThisWeek = () => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get(
      `SELECT COUNT(*) as total FROM users 
       WHERE createdAt >= datetime('now', '-7 days')`,
      (err, row) => {
        if (err) reject(err);
        else resolve(row?.total || 0);
      }
    );
  });
};
