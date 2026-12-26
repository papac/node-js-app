module.exports = {
  redirectTo: "/",

  // API keys accepted on the API routes, comma-separated so a key can be
  // rotated (old and new valid together). Empty = every API call refused.
  apiKeys: (process.env.API_KEY || '')
    .split(',')
    .map(key => key.trim())
    .filter(Boolean),

  // Request header carrying the key
  apiKeyHeader: (process.env.API_KEY_HEADER || 'x-api-key').toLowerCase()
};
