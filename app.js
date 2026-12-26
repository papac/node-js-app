// The config package reads ./config from the working directory by default:
// pin it so the app starts from anywhere
process.env.NODE_CONFIG_DIR = process.env.NODE_CONFIG_DIR || require('path').join(__dirname, 'config');

// Optimisation of configuration loader (config/default.js loads the .env file)
global.__config = require('config');
global.__helper = require('./helpers');
global.__logger = require('./services/logger.service');
global.__ = require('i18n');

// Util package
const path = require('path');

// See: https://www.npmjs.com/package/i18n
__.configure({
  locales: ['en', 'fr'],
  defaultLocale: 'fr',
  directory: path.join(__dirname, 'frontend/lang')
});

const glob = require("glob");
const express = require('express');

const app = express();

// Behind a reverse proxy (TLS ended upstream), needed for secure cookies
if (__config.trustProxy) {
  app.set('trust proxy', 1);
}

// We load the request parse and init package
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const morgan = require('morgan');
const assignToRequestId = require('./middlewares/assign-id.middleware');
const helmet = require('helmet');

app.use(express.static(path.join(__dirname, 'public')));
app.use(helmet());

// Health checks, mounted before logging and session so probes stay cheap
const health = require('./controllers/health.controller');
app.get('/health', health.live);
app.get('/health/ready', health.ready);

app.use(assignToRequestId);
app.use(morgan('combined', {
  stream: __logger.stream
}));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({
  extended: false
}));
app.use(session(__config.session));
app.use(__.init);

// Set the view engine
if (__config.withViewEngine) {
  app.set("view engine", __config.view.engine);
  app.set("views", __config.view.directory);
}

// Load application routes synchronously, so they are all mounted before the
// server listens and before the 404 and error handlers
glob.sync('routes/*.js', { cwd: __dirname }).sort().forEach(file => {
  app.use(require(path.join(__dirname, file)));
});

app.use(require('./middlewares/404.middleware'));
app.use(require('./middlewares/error-catcher.middleware'));

module.exports = app;
