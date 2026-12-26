const mongoose = require('mongoose');

// Index = mongoose.connection.readyState
const MONGO_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

function send(res, code, body) {
  res.set('Cache-Control', 'no-store');
  res.status(code).json(Object.assign(body, {
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  }));
}

// Liveness: the process answers. Never depends on MongoDB, so an
// orchestrator does not restart the app while the database is down.
exports.live = (req, res) => {
  send(res, 200, { status: 'ok' });
};

// Readiness: the app can serve traffic (MongoDB connected).
exports.ready = (req, res) => {
  const mongodb = MONGO_STATES[mongoose.connection.readyState] || 'unknown';
  const ok = mongodb === 'connected';

  send(res, ok ? 200 : 503, {
    status: ok ? 'ok' : 'unavailable',
    checks: { mongodb }
  });
};
