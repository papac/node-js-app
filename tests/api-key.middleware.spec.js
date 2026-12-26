const expect = require('chai').expect;
const { apiKey } = require('../middlewares/api-key.middleware');

// Run the middleware with a request carrying `headers`; resolve 'next' or the status
function run(middleware, headers) {
  const lower = Object.keys(headers).reduce((acc, name) => {
    acc[name.toLowerCase()] = headers[name];
    return acc;
  }, {});
  const req = { get: (name) => lower[name.toLowerCase()] };

  return new Promise((resolve) => {
    const res = {
      status: (code) => ({ json: () => resolve(code) })
    };
    middleware(req, res, () => resolve('next'));
  });
}

describe('apiKey middleware', () => {
  it('lets a valid key through', async () => {
    expect(await run(apiKey(['secret'], 'x-api-key'), { 'X-API-Key': 'secret' })).to.equal('next');
  });

  it('accepts any of several keys (rotation)', async () => {
    const mw = apiKey(['old', 'new'], 'x-api-key');
    expect(await run(mw, { 'x-api-key': 'old' })).to.equal('next');
    expect(await run(mw, { 'x-api-key': 'new' })).to.equal('next');
  });

  it('reads the header named in the configuration', async () => {
    const mw = apiKey(['secret'], 'x-callisto-key');
    expect(await run(mw, { 'X-Callisto-Key': 'secret' })).to.equal('next');
    expect(await run(mw, { 'X-API-Key': 'secret' })).to.equal(401);
  });

  it('refuses a missing, empty or wrong key', async () => {
    const mw = apiKey(['secret'], 'x-api-key');
    expect(await run(mw, {})).to.equal(401);
    expect(await run(mw, { 'x-api-key': '' })).to.equal(401);
    expect(await run(mw, { 'x-api-key': 'secret ' })).to.equal(401);
  });

  it('fails closed when no key is configured', async () => {
    const mw = apiKey([], 'x-api-key');
    expect(await run(mw, { 'x-api-key': '' })).to.equal(401);
    expect(await run(mw, { 'x-api-key': 'anything' })).to.equal(401);
  });
});
