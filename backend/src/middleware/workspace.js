const Workspace = require('../models/Workspace');

function roleRank(role) {
  if (role === 'owner') return 3;
  if (role === 'admin') return 2;
  if (role === 'member') return 1;
  return 0;
}

function loadWorkspace(paramName = 'workspaceId') {
  return async function workspaceLoader(req, res, next) {
    try {
      const id = req.params[paramName] || req.body.workspaceId || req.query.workspaceId;
      if (!id) return res.status(400).json({ error: 'workspaceId required' });
      const ws = await Workspace.findById(id);
      if (!ws) return res.status(404).json({ error: 'Workspace not found' });
      const uid = req.userId;
      const member = ws.members.find((m) => m.user.toString() === uid);
      if (!member) return res.status(403).json({ error: 'Forbidden' });
      req.workspace = ws;
      req.workspaceRole = member.role;
      next();
    } catch (e) {
      next(e);
    }
  };
}

function requireWorkspaceRole(minRole) {
  return (req, res, next) => {
    if (!req.workspaceRole) return res.status(403).json({ error: 'Forbidden' });
    if (roleRank(req.workspaceRole) < roleRank(minRole)) {
      return res.status(403).json({ error: 'Insufficient role' });
    }
    next();
  };
}

async function loadWorkspaceFromQuery(req, res, next) {
  try {
    const id = req.query.workspaceId || req.body?.workspaceId;
    if (!id) return res.status(400).json({ error: 'workspaceId required' });
    const ws = await Workspace.findById(id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });
    const uid = req.userId;
    const member = ws.members.find((m) => m.user.toString() === uid);
    if (!member) return res.status(403).json({ error: 'Forbidden' });
    req.workspace = ws;
    req.workspaceRole = member.role;
    next();
  } catch (e) {
    next(e);
  }
}

module.exports = { loadWorkspace, loadWorkspaceFromQuery, requireWorkspaceRole, roleRank };
