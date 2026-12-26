const path = require('path');

module.exports = {
  directory: path.join(__dirname, '..', 'frontend', 'views'),
  engine: process.env.VIEW_ENGINE || 'pug'
};
