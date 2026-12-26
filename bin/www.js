const fs = require('fs');
const mongoose = require('mongoose');

// app.js loads the configuration (and the .env file) and the globals
const app = require('../app');

let server;

if (__config.withHttps) {
  const https = require('https');
  const { key, cert } = __config.certificate;

  if (!key || !cert) {
    __logger.error('APP_HTTPS=yes needs SSL_KEY_PATH and SSL_CERT_PATH');
    process.exit(1);
  }

  // We create the server
  server = https.createServer({
    key: fs.readFileSync(key),
    cert: fs.readFileSync(cert)
  }, app);
} else {
  const http = require('http');
  // We create the server
  server = http.createServer(app);
}

// After an uncaught exception the process state is unknown: log and exit,
// the process manager (nodemon, docker, systemd...) restarts it
process.on('uncaughtException', (err) => {
  __logger.error(`uncaughtException: ${err.stack || err.message}`);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  __logger.error(`unhandledRejection: ${reason && reason.stack ? reason.stack : reason}`);
});

// Graceful shutdown: stop accepting connections, close MongoDB, then exit.
// Without the explicit exit the open MongoDB connection keeps the process alive.
let shuttingDown = false;
const shutdown = (signal) => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  __logger.info(`${signal} received, server shutdown at ${new Date().toISOString()}`);

  // Do not wait forever on keep-alive connections
  setTimeout(() => process.exit(1), 10000).unref();

  server.close((err) => {
    if (err) {
      __logger.error(err.message);
    }
    const code = err ? 1 : 0;

    // disconnect() never settles while the first connection is still
    // pending (MongoDB unreachable): only close an open connection
    if (mongoose.connection.readyState !== 1) {
      return process.exit(code);
    }
    mongoose.disconnect().finally(() => process.exit(code));
  });

  // Node >= 18.2: drop idle keep-alive sockets so close() can finish
  if (typeof server.closeIdleConnections === 'function') {
    server.closeIdleConnections();
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Error listener
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    __logger.error(`The port ${err.port} is already in use`);
  } else {
    __logger.error(err.stack || err.message);
  }
  process.exit(1);
});

// MongoDB connection. The first connection is not retried by the driver: retry
// here instead of exiting, so the app stays up (and nodemon does not report a
// crash) while MongoDB starts. /health/ready answers 503 until it is connected.
const MONGO_RETRY_MS = 5000;

const connectMongo = () => {
  if (!__config.mongodb) {
    __logger.error('MONGO_URL is not set');
    process.exit(1);
  }

  mongoose.connect(__config.mongodb, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  }).then(() => {
    __logger.info('MongoDB Connected');
  }).catch((err) => {
    // A shutdown during the first connection aborts it: not a failure
    if (shuttingDown) {
      return;
    }
    // A server selection timeout comes with an empty message: show the name too
    const reason = [err.name, err.message].filter(Boolean).join(': ');
    __logger.error(`MongoDB unreachable at startup (${reason}). Retrying in ${MONGO_RETRY_MS / 1000}s`);
    setTimeout(connectMongo, MONGO_RETRY_MS).unref();
  });
};

connectMongo();

// Launch the application server
server.listen(__config.port, () => {
  __logger.info(`Server start at ${__config.url}`);
});
