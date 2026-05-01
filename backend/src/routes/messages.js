const { Router } = require('express');
const msg = require('../controllers/messageController');
const { requireAuth } = require('../middleware/auth');
const { loadWorkspaceFromQuery } = require('../middleware/workspace');

const r = Router();
r.use(requireAuth);
r.get('/channels', loadWorkspaceFromQuery, msg.listChannels);
r.post('/channels', loadWorkspaceFromQuery, msg.createChannel);
r.get('/channels/:channelId', loadWorkspaceFromQuery, msg.listMessages);
r.post('/channels/:channelId', loadWorkspaceFromQuery, msg.postMessage);
r.get('/dm', loadWorkspaceFromQuery, msg.listDmChannels);
r.post('/dm', loadWorkspaceFromQuery, msg.getOrCreateDm);

module.exports = r;
