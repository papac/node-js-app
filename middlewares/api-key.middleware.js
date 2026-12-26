const crypto = require('crypto');

// Compare digests so the comparison is constant-time and does not leak the
// key length (timingSafeEqual needs buffers of equal length)
const digest = (value) => crypto.createHash('sha256').update(value).digest();

/**
 * Build the middleware. Exported as a factory so tests can pass their own
 * keys; the default export reads them from the configuration (API_KEY).
 *
 * @param {Array<String>} keys
 * @param {String} header lower-case header name
 */
const apiKey = (keys, header) => {
  const expected = keys.map(digest);

  return (req, res, next) => {
    const provided = req.get(header);

    // Fail closed: no key configured means nobody gets in
    if (expected.length > 0 && typeof provided === 'string' && provided !== '') {
      const candidate = digest(provided);
      // Check every key (no early exit), so timing does not tell which matched
      const match = expected.reduce(
        (found, key) => crypto.timingSafeEqual(key, candidate) || found,
        false
      );

      if (match) {
        return next();
      }
    }

    return res.status(401).json({ message: 'Invalid or missing API key' });
  };
};

let configured;

module.exports = (req, res, next) => {
  if (!configured) {
    if (__config.auth.apiKeys.length === 0) {
      __logger.warn('API_KEY is not set: every API route answers 401');
    }
    configured = apiKey(__config.auth.apiKeys, __config.auth.apiKeyHeader);
  }
  return configured(req, res, next);
};

module.exports.apiKey = apiKey;
