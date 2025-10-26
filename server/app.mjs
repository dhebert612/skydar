import express from 'express';
import compression from 'compression';
import planetsRouter from './routers/planets.mjs';
import lightPollutionRouter from './routers/lightPollution.mjs';

const app = express();
const PORT = 3000;

app.use(compression());

app.use('/api', planetsRouter);
app.use('/api', lightPollutionRouter);

app.use((req, res, next) => {
  const err = new Error(`Not Found: ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error'
  });
});

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.debug('HTTP server closed (SIGTERM)');
  });
});

process.on('SIGINT', () => {
  server.close(() => {
    console.debug('HTTP server closed (SIGINT)');
    process.exit(0);
  });
});

export default app;