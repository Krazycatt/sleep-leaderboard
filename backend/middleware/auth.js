// Simple session validation middleware
function authMiddleware(req, res, next) {
  const sessionId = req.headers['x-session-id'] || req.query.sessionId;

  if (!sessionId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // In a real app, you'd validate the session in a database
  // For now, we trust the client-side session ID
  req.sessionId = sessionId;
  req.classId = req.headers['x-class-id'] || req.query.classId;

  next();
}

module.exports = authMiddleware;
