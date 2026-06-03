const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;
const SERVICE_NAME = 'gateway';

// --------------- Service URLs (resolved by Docker DNS) ---------------
const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL || 'http://localhost:3001';
const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || 'http://localhost:3002';

// --------------- Gateway own routes ---------------

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, uptime: process.uptime() });
});

app.get('/', (_req, res) => {
  res.json({
    service: SERVICE_NAME,
    message: 'API Gateway — route traffic to microservices',
    routes: {
      '/users/*': USERS_SERVICE_URL,
      '/orders/*': ORDERS_SERVICE_URL,
    },
    timestamp: new Date().toISOString(),
  });
});

// --------------- Proxy to downstream services ---------------

app.use(
  '/users',
  createProxyMiddleware({
    target: USERS_SERVICE_URL,
    changeOrigin: true,
    on: {
      proxyReq: (_proxyReq, req) => {
        console.log(`[${SERVICE_NAME}] → ${req.method} ${req.originalUrl} → ${USERS_SERVICE_URL}`);
      },
      error: (err, _req, res) => {
        console.error(`[${SERVICE_NAME}] Users proxy error: ${err.message}`);
        res.status(502).json({ error: 'Users service unavailable' });
      },
    },
  }),
);

app.use(
  '/orders',
  createProxyMiddleware({
    target: ORDERS_SERVICE_URL,
    changeOrigin: true,
    on: {
      proxyReq: (_proxyReq, req) => {
        console.log(`[${SERVICE_NAME}] → ${req.method} ${req.originalUrl} → ${ORDERS_SERVICE_URL}`);
      },
      error: (err, _req, res) => {
        console.error(`[${SERVICE_NAME}] Orders proxy error: ${err.message}`);
        res.status(502).json({ error: 'Orders service unavailable' });
      },
    },
  }),
);

// --------------- Start ---------------
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[${SERVICE_NAME}] Listening on port ${PORT}`);
  console.log(`[${SERVICE_NAME}] Proxying /users → ${USERS_SERVICE_URL}`);
  console.log(`[${SERVICE_NAME}] Proxying /orders → ${ORDERS_SERVICE_URL}`);
});
