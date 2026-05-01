const ActivityLog = require('../models/ActivityLog');

async function logActivity(workspaceId, actorId, action, entityType, entityId, meta = {}) {
  try {
    await ActivityLog.create({
      workspace: workspaceId,
      actor: actorId,
      action,
      entityType,
      entityId,
      meta,
    });
  } catch (e) {
    console.error('activity log failed', e.message);
  }
}

module.exports = { logActivity };
