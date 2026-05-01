const User = require('../models/User');

async function me(req, res, next) {
  try {
    const u = await User.findById(req.userId).select('-password -refreshTokenHash');
    res.json(u);
  } catch (e) {
    next(e);
  }
}

async function updateMe(req, res, next) {
  try {
    const { name, avatar, currentWorkspace } = req.body;
    const patch = {};
    if (name != null) patch.name = name;
    if (avatar != null) patch.avatar = avatar;
    if (currentWorkspace != null) patch.currentWorkspace = currentWorkspace;
    const u = await User.findByIdAndUpdate(req.userId, patch, { new: true }).select(
      '-password -refreshTokenHash'
    );
    res.json(u);
  } catch (e) {
    next(e);
  }
}

async function lookupByEmail(req, res, next) {
  try {
    const email = (req.query.email || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ error: 'email required' });
    const u = await User.findOne({ email }).select('name email avatar');
    if (!u) return res.json({ user: null });
    res.json({ user: { id: u._id, name: u.name, email: u.email, avatar: u.avatar } });
  } catch (e) {
    next(e);
  }
}

module.exports = { me, updateMe, lookupByEmail };
