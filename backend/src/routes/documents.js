const { Router } = require('express');
const doc = require('../controllers/documentController');
const { requireAuth } = require('../middleware/auth');
const { loadWorkspaceFromQuery } = require('../middleware/workspace');

const r = Router();
r.use(requireAuth);
r.get('/', loadWorkspaceFromQuery, doc.list);
r.post('/', loadWorkspaceFromQuery, doc.create);
r.get('/:documentId', loadWorkspaceFromQuery, doc.getOne);
r.patch('/:documentId', loadWorkspaceFromQuery, doc.update);
r.delete('/:documentId', loadWorkspaceFromQuery, doc.remove);

module.exports = r;
