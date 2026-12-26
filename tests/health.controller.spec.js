const expect = require('chai').expect;
const mongoose = require('mongoose');
const health = require('../controllers/health.controller');

function fakeResponse() {
  const res = { headers: {} };
  res.set = (name, value) => { res.headers[name] = value; return res; };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
}

describe('HealthController', () => {
  describe('#live()', () => {
    it('answers 200 without looking at MongoDB', () => {
      const res = fakeResponse();
      health.live({}, res);

      expect(res.statusCode).to.equal(200);
      expect(res.body.status).to.equal('ok');
      expect(res.body.uptime).to.be.a('number');
      expect(res.headers['Cache-Control']).to.equal('no-store');
    });
  });

  describe('#ready()', () => {
    it('answers 503 while MongoDB is not connected', () => {
      // No connection was opened in this test process
      expect(mongoose.connection.readyState).to.equal(0);

      const res = fakeResponse();
      health.ready({}, res);

      expect(res.statusCode).to.equal(503);
      expect(res.body.status).to.equal('unavailable');
      expect(res.body.checks.mongodb).to.equal('disconnected');
    });
  });
});
