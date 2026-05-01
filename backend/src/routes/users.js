const { Router } = require('express');
const user = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');

const r = Router();
r.get('/me', requireAuth, user.me);
r.patch('/me', requireAuth, user.updateMe);
r.get('/lookup', requireAuth, user.lookupByEmail);

module.exports = r;
