// Used when APP_HTTPS=yes
module.exports = {
  key: process.env.SSL_KEY_PATH,
  cert: process.env.SSL_CERT_PATH
};
