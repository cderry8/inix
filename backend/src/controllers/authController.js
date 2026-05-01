const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const { hashToken } = require('../utils/tokens');

const REFRESH_COOKIE = 'refreshToken';
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: 'member',
    });
    const accessToken = signAccess({ sub: user._id.toString() }, process.env.JWT_ACCESS_SECRET);
    const refreshToken = signRefresh({ sub: user._id.toString() }, process.env.JWT_REFRESH_SECRET);
    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();
    res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTS);
    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        workspaceId: user.workspaceId,
        avatar: user.avatar,
      },
      accessToken,
    });
  } catch (e) {
    next(e);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password +refreshTokenHash');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const accessToken = signAccess({ sub: user._id.toString() }, process.env.JWT_ACCESS_SECRET);
    const refreshToken = signRefresh({ sub: user._id.toString() }, process.env.JWT_REFRESH_SECRET);
    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();
    res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTS);
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        workspaceId: user.workspaceId,
        avatar: user.avatar,
        currentWorkspace: user.currentWorkspace,
      },
      accessToken,
    });
  } catch (e) {
    next(e);
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies[REFRESH_COOKIE];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    let payload;
    try {
      payload = verifyRefresh(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const accessToken = signAccess({ sub: user._id.toString() }, process.env.JWT_ACCESS_SECRET);
    const newRefresh = signRefresh({ sub: user._id.toString() }, process.env.JWT_REFRESH_SECRET);
    user.refreshTokenHash = hashToken(newRefresh);
    await user.save();
    res.cookie(REFRESH_COOKIE, newRefresh, COOKIE_OPTS);
    res.json({ accessToken });
  } catch (e) {
    next(e);
  }
}

async function logout(req, res, next) {
  try {
    const token = req.cookies[REFRESH_COOKIE];
    if (token) {
      try {
        const payload = verifyRefresh(token, process.env.JWT_REFRESH_SECRET);
        await User.findByIdAndUpdate(payload.sub, { refreshTokenHash: null });
      } catch {
        /* ignore */
      }
    }
    res.clearCookie(REFRESH_COOKIE, { ...COOKIE_OPTS, maxAge: 0 });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

module.exports = { register, login, refresh, logout, REFRESH_COOKIE };
