module.exports = (req, res, next) => {
  req.id = __helper.uuid();
  res.set('X-Request-Id', req.id);
  next();
};
