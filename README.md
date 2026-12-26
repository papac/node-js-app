# NodeJs Application structure

This is Nodejs application boilerplate.
It help you to make a great architecture for start nodejs application.

## Required

Install and run your MongoDB Server. If the server is not running and you start the application, there will be an error.

## Installation

For install the new project instance you can make.

```bash
git clone https://github.com/papac/node-js-app
cd node-js-app 
```

### Copie the env file

```bash
cp .env.dev .env
```

### Install applicatiom dependences

Install all application dependences and build assets

```bash
npm install
npm run dev
```

### Run the dev server

Launch the development serveur.

> Not forget to run your MongoDB Server

```bash
npm start
```

### Run the tests

```bash
npm test
```

## Health checks

- `GET /health`: liveness, always `200` while the process answers.
- `GET /health/ready`: readiness, `200` when MongoDB is connected, `503` otherwise.

## API key

`POST /create`, `GET /users`, `GET /users/:id` and `DELETE /users/:id` need an API key
in a request header. The key comes from the environment:

- `API_KEY`: the accepted key; several comma-separated keys are all valid (rotation).
  Empty = every API call answers `401`.
- `API_KEY_HEADER`: the header name, `X-API-Key` by default.

```bash
curl -H "X-API-Key: $API_KEY" http://localhost:3000/users
```

`/` and `/health*` stay public.

## Production

`NODE_ENV=production` loads `.env.production`. Before starting:

- set `SESSION_SECRET` to a long random value (the app refuses to start without one);
- with `APP_HTTPS=yes`, set `SSL_KEY_PATH` and `SSL_CERT_PATH`;
- behind a reverse proxy that ends TLS, use `APP_HTTPS=no` and `TRUST_PROXY=yes`.

### Enjoy
