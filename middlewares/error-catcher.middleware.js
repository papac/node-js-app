// Last middleware of the stack: turns any error into a response.
// Express recognises an error handler by its 4 arguments, keep `next`.
module.exports = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = Number.isInteger(err.status) ? err.status
    : Number.isInteger(err.code) && err.code >= 400 && err.code < 600 ? err.code
    : 500;

  if (status >= 500) {
    __logger.error(`[${req.id}] ${err.stack || err.message || err}`);
  }

  // Do not leak internal error details in production
  const message = status >= 500 && __config.env === 'production'
    ? 'Internal Server Error'
    : (err.message || String(err));

  res.status(status);

  if (__config.withViewEngine && req.accepts(['json', 'html']) === 'html') {
    return res.render('errors/500', { message });
  }

  return res.json({ message });
};
