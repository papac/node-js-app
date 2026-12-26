// Values the app needs, set before it loads; a real .env never overrides them
// (dotenv keeps variables already set)
process.env.APP_ENV = process.env.APP_ENV || 'test';
process.env.WITH_VIEW_LOADING = 'yes';
process.env.VIEW_ENGINE = 'pug';
// Random per run: no literal credential in the repository
const randomValue = () => require('crypto').randomBytes(16).toString('hex');
process.env.SESSION_SECRET = process.env.SESSION_SECRET || randomValue();
process.env.API_KEY = randomValue();
process.env.API_KEY_HEADER = 'X-API-Key';
const KEY = { 'X-API-Key': process.env.API_KEY };

const chai = require('chai'); // See: https://www.chaijs.com
const chaiHttp = require('chai-http'); // See: https://www.chaijs.com/plugins/chai-http
const expect = chai.expect;

chai.use(chaiHttp);

// The app in memory: no server to start, no MongoDB needed for these routes
const app = require('../app');

describe('UserController', () => {
  describe('#index()', () => {
    it('renders the home page', async () => {
      const res = await chai.request(app).get('/');

      expect(res).to.have.status(200);
      expect(res).to.be.html;
      expect(res).to.have.header('x-request-id');
    });
  });

  describe('#show()', () => {
    it('answers 404 for a malformed id instead of a CastError', async () => {
      const res = await chai.request(app).get('/users/not-an-id').set(KEY);

      expect(res).to.have.status(404);
      expect(res.body.message).to.equal('User not found');
    });
  });

  describe('API key', () => {
    it('answers 401 without the header', async () => {
      const res = await chai.request(app).get('/users/not-an-id');

      expect(res).to.have.status(401);
      expect(res.body.message).to.equal('Invalid or missing API key');
    });

    it('answers 401 with a wrong key', async () => {
      const res = await chai.request(app)
        .delete('/users/not-an-id')
        .set('X-API-Key', 'wrong');

      expect(res).to.have.status(401);
    });

    it('leaves the home page public', async () => {
      const res = await chai.request(app).get('/');

      expect(res).to.have.status(200);
    });
  });

  describe('#delete()', () => {
    it('answers 404 for a malformed id and deletes nothing', async () => {
      const res = await chai.request(app).delete('/users/not-an-id').set(KEY);

      expect(res).to.have.status(404);
    });
  });

  describe('#create()', () => {
    it('answers 422 with the validation errors', async () => {
      const res = await chai.request(app)
        .post('/create')
        .set(KEY)
        .send({ name: 'Ada', email: 'not-an-email' });

      expect(res).to.have.status(422);
      expect(res.body.errors).to.be.an('array').that.is.not.empty;
    });
  });

  describe('404', () => {
    it('answers JSON to an API client', async () => {
      const res = await chai.request(app)
        .get('/does-not-exist')
        .set('Accept', 'application/json');

      expect(res).to.have.status(404);
      expect(res.body.message).to.equal('Not Found');
    });

    it('renders the 404 page to a browser', async () => {
      const res = await chai.request(app)
        .get('/does-not-exist')
        .set('Accept', 'text/html');

      expect(res).to.have.status(404);
      expect(res).to.be.html;
    });
  });
});

describe('asyncHandler', () => {
  const asyncHandler = require('../middlewares/async-handler.middleware');

  it('passes a rejected promise to next() instead of hanging', async () => {
    const boom = new Error('boom');
    let received;

    await new Promise((resolve) => {
      asyncHandler(async () => { throw boom; })({}, {}, (err) => {
        received = err;
        resolve();
      });
    });

    expect(received).to.equal(boom);
  });
});
