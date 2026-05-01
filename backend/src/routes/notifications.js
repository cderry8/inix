const { Router } = require('express');
const n = require('../controllers/notificationController');
const { requireAuth } = require('../middleware/auth');

const r = Router();
r.use(requireAuth);
r.get('/', n.list);
r.patch('/:id/read', n.markRead);
r.post('/read-all', n.markAllRead);

module.exports = r;
