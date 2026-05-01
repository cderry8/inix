const User = require('../models/User');
const { verifyAccess } = require('../utils/jwt');

function getBearerToken(req) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return null;
  return h.slice(7);
}

async function requireAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const secret = process.env.JWT_ACCESS_SECRET;
    const payload = verifyAccess(token, secret);
    const user = await User.findById(payload.sub).select('-password -refreshTokenHash');
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    req.userId = user._id.toString();
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) return next();
    const secret = process.env.JWT_ACCESS_SECRET;
    const payload = verifyAccess(token, secret);
    const user = await User.findById(payload.sub).select('-password -refreshTokenHash');
    if (user) {
      req.user = user;
      req.userId = user._id.toString();
    }
    next();
  } catch {
    next();
  }
}

module.exports = { requireAuth, optionalAuth, getBearerToken };
