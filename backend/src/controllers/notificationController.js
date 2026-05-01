const Notification = require('../models/Notification');

async function list(req, res, next) {
  try {
    const items = await Notification.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(items);
  } catch (e) {
    next(e);
  }
}

async function markRead(req, res, next) {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { read: true },
      { new: true }
    );
    if (!n) return res.status(404).json({ error: 'Not found' });
    res.json(n);
  } catch (e) {
    next(e);
  }
}

async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany({ user: req.userId, read: false }, { read: true });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, markRead, markAllRead };
