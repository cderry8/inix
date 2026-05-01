const { Router } = require('express');
const search = require('../controllers/searchController');
const { requireAuth } = require('../middleware/auth');
const { loadWorkspaceFromQuery } = require('../middleware/workspace');

const r = Router();
r.use(requireAuth);
r.get('/', loadWorkspaceFromQuery, search.search);

module.exports = r;
