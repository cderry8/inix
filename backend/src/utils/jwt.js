const jwt = require('jsonwebtoken');

const ACCESS_TTL = '15m';
const REFRESH_TTL = '7d';

function signAccess(payload, secret) {
  return jwt.sign(payload, secret, { expiresIn: ACCESS_TTL });
}

function signRefresh(payload, secret) {
  return jwt.sign(payload, secret, { expiresIn: REFRESH_TTL });
}

function verifyAccess(token, secret) {
  return jwt.verify(token, secret);
}

function verifyRefresh(token, secret) {
  return jwt.verify(token, secret);
}

module.exports = {
  signAccess,
  signRefresh,
  verifyAccess,
  verifyRefresh,
  ACCESS_TTL,
  REFRESH_TTL,
};
