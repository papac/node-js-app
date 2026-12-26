// Express 4 does not catch a rejected promise from an async handler: the
// request hangs and the error becomes an unhandledRejection. This wrapper
// sends it to the error middleware instead.
module.exports = (handler) => (req, res, next) => {
  Promise.resolve()
    .then(() => handler(req, res, next))
    .catch(next);
};
