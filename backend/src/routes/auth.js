const { Router } = require('express');
const auth = require('../controllers/authController');

const r = Router();
r.post('/register', auth.register);
r.post('/login', auth.login);
r.post('/refresh', auth.refresh);
r.post('/logout', auth.logout);

module.exports = r;
