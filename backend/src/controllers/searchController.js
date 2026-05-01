const Document = require('../models/Document');
const Message = require('../models/Message');
const Task = require('../models/Task');

async function search(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const workspaceId = req.query.workspaceId || req.params.workspaceId;
    if (!workspaceId) return res.status(400).json({ error: 'workspaceId required' });
    if (!q) return res.json({ documents: [], messages: [], tasks: [] });

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [documents, tasks] = await Promise.all([
      Document.find({
        workspace: workspaceId,
        $or: [{ title: regex }, { content: regex }],
      })
        .limit(25)
        .select('title updatedAt folder'),
      Task.find({
        workspace: workspaceId,
        $or: [{ title: regex }, { description: regex }],
      })
        .limit(25)
        .select('title status'),
    ]);

    const messages = await Message.find({
      workspace: workspaceId,
      content: regex,
    })
      .limit(25)
      .populate('sender', 'name')
      .select('content channel createdAt sender');

    res.json({ documents, messages, tasks });
  } catch (e) {
    next(e);
  }
}

module.exports = { search };
