const { Router } = require('express');
const ws = require('../controllers/workspaceController');
const { requireAuth } = require('../middleware/auth');
const { loadWorkspace } = require('../middleware/workspace');

const r = Router();
r.use(requireAuth);
r.get('/', ws.listMine);
r.post('/', ws.create);
r.post('/switch', ws.switchWorkspace);
r.get('/:workspaceId', loadWorkspace('workspaceId'), ws.getOne);
r.post('/:workspaceId/invite', loadWorkspace('workspaceId'), ws.invite);
r.patch('/:workspaceId/members/:userId', loadWorkspace('workspaceId'), ws.updateMemberRole);
r.get('/:workspaceId/folders', loadWorkspace('workspaceId'), ws.listFolders);
r.post('/:workspaceId/folders', loadWorkspace('workspaceId'), ws.createFolder);
r.get('/:workspaceId/activity', loadWorkspace('workspaceId'), ws.listActivity);

module.exports = r;
