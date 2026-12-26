module.exports = (req, res) => {
  res.status(404);

  // An API client gets JSON; rendering needs the view engine
  if (__config.withViewEngine && req.accepts(['json', 'html']) === 'html') {
    return res.render('errors/404');
  }

  return res.json({ message: 'Not Found' });
};
