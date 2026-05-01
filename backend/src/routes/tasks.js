const { Router } = require('express');
const task = require('../controllers/taskController');
const { requireAuth } = require('../middleware/auth');
const { loadWorkspaceFromQuery } = require('../middleware/workspace');

const r = Router();
r.use(requireAuth);
r.get('/', loadWorkspaceFromQuery, task.list);
r.post('/', loadWorkspaceFromQuery, task.create);
r.post('/reorder', loadWorkspaceFromQuery, task.reorder);
r.patch('/:taskId', loadWorkspaceFromQuery, task.update);
r.delete('/:taskId', loadWorkspaceFromQuery, task.remove);

module.exports = r;
