// See: https://www.npmjs.com/package/express-session

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET is not set');
}

// A cookie Domain must be a host name: "/" (the old default) makes browsers
// drop the cookie, so the session never sticks. Empty = current host.
const domain = process.env.SESSION_DOMAIN;
const maxAge = parseInt(process.env.SESSION_DURATION, 10);

module.exports = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  // No session (and no cookie) until something is stored in it
  saveUninitialized: false,
  cookie: {
    domain: domain && domain !== '/' ? domain : undefined,
    secure: process.env.SESSION_SECURE === 'yes',
    maxAge: Number.isNaN(maxAge) ? undefined : maxAge,
    httpOnly: process.env.SESSION_HTTP_ONLY !== 'no',
    sameSite: 'lax'
  }
};
