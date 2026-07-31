const { verifyToken, verifyAdminToken, extractToken } = require('./auth');
const { getUserById } = require('./db/queries');

async function isAdminRequest(req) {
  const token = extractToken(req.headers.authorization);
  if (!token) return false;
  if (verifyAdminToken(token)) return true;

  const decoded = verifyToken(token);
  if (!decoded) return false;

  const user = await getUserById(decoded.userId);
  return !!user && user.role === 'admin';
}

module.exports = { isAdminRequest };
