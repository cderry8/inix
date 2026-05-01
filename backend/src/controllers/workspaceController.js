const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');
const User = require('../models/User');
const { logActivity } = require('../utils/activity');

async function listMine(req, res, next) {
  try {
    const uid = req.userId;
    const list = await Workspace.find({ 'members.user': uid })
      .sort({ updatedAt: -1 })
      .populate('owner', 'name email avatar');
    res.json(list);
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { name } = req.body;
    const ownerId = req.userId;
    const ws = await Workspace.create({
      name,
      owner: ownerId,
      members: [{ user: ownerId, role: 'owner' }],
    });
    await Channel.create({
      workspace: ws._id,
      name: 'general',
      type: 'channel',
      participants: [],
    });
    await User.findByIdAndUpdate(ownerId, {
      currentWorkspace: ws._id,
      workspaceId: ws._id,
    });
    await logActivity(ws._id, ownerId, 'workspace_created', 'Workspace', ws._id, { name });
    const populated = await Workspace.findById(ws._id).populate('owner', 'name email avatar');
    res.status(201).json(populated);
  } catch (e) {
    next(e);
  }
}

async function getOne(req, res, next) {
  try {
    const populated = await Workspace.findById(req.workspace._id).populate(
      'members.user',
      'name email avatar'
    );
    res.json(populated);
  } catch (e) {
    next(e);
  }
}

async function invite(req, res, next) {
  try {
    const { email, role = 'member' } = req.body;
    if (!['admin', 'member'].includes(role)) {
      return res.status(400).json({ error: 'invalid role' });
    }
    const inviteRole = role;
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    const ws = req.workspace;
    if (!user) {
      return res.status(202).json({
        mockEmailSent: true,
        message: `Invitation email sent to ${email} (mock)`,
      });
    }
    const exists = ws.members.some((m) => m.user.toString() === user._id.toString());
    if (exists) return res.status(409).json({ error: 'User already in workspace' });
    ws.members.push({ user: user._id, role: inviteRole });
    await ws.save();
    await logActivity(ws._id, req.userId, 'user_invited', 'User', user._id, {
      email: user.email,
    });
    await User.findByIdAndUpdate(user._id, { workspaceId: ws._id });
    const populated = await Workspace.findById(ws._id).populate('members.user', 'name email avatar');
    res.json(populated);
  } catch (e) {
    next(e);
  }
}

async function switchWorkspace(req, res, next) {
  try {
    const { workspaceId } = req.body;
    const ws = await Workspace.findById(workspaceId);
    if (!ws) return res.status(404).json({ error: 'Not found' });
    const member = ws.members.find((m) => m.user.toString() === req.userId);
    if (!member) return res.status(403).json({ error: 'Forbidden' });
    await User.findByIdAndUpdate(req.userId, {
      currentWorkspace: ws._id,
      workspaceId: ws._id,
    });
    res.json({ ok: true, currentWorkspace: ws._id });
  } catch (e) {
    next(e);
  }
}

async function updateMemberRole(req, res, next) {
  try {
    if (req.workspaceRole !== 'owner') {
      return res.status(403).json({ error: 'Only owner can change roles' });
    }
    const { userId } = req.params;
    const { role } = req.body;
    if (!['owner', 'admin', 'member'].includes(role)) {
      return res.status(400).json({ error: 'invalid role' });
    }
    const ws = req.workspace;
    if (userId === ws.owner.toString() && role !== 'owner') {
      return res.status(400).json({ error: 'Cannot demote owner' });
    }
    const m = ws.members.find((x) => x.user.toString() === userId);
    if (!m) return res.status(404).json({ error: 'Member not found' });
    m.role = role;
    if (role === 'owner') ws.owner = userId;
    await ws.save();
    res.json(ws);
  } catch (e) {
    next(e);
  }
}

async function listFolders(req, res, next) {
  try {
    const Folder = require('../models/Folder');
    const folders = await Folder.find({ workspace: req.workspace._id }).sort({ name: 1 });
    res.json(folders);
  } catch (e) {
    next(e);
  }
}

async function createFolder(req, res, next) {
  try {
    const Folder = require('../models/Folder');
    const { name, parent } = req.body;
    const f = await Folder.create({
      workspace: req.workspace._id,
      name,
      parent: parent || null,
    });
    await logActivity(req.workspace._id, req.userId, 'folder_created', 'Folder', f._id, { name });
    res.status(201).json(f);
  } catch (e) {
    next(e);
  }
}

async function listActivity(req, res, next) {
  try {
    const ActivityLog = require('../models/ActivityLog');
    const logs = await ActivityLog.find({ workspace: req.workspace._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('actor', 'name email avatar');
    res.json(logs);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listMine,
  create,
  getOne,
  invite,
  switchWorkspace,
  updateMemberRole,
  listFolders,
  createFolder,
  listActivity,
};
