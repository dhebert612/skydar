import express from 'express';
import compression from 'compression';
import createPlanetsRouter from './routers/planets.mjs';
import createLightPollutionRouter from './routers/lightPollution.mjs';
import { db } from './db/db.mjs';

const app = express();
export default app;
const PORT = 3000;

app.use(compression());
app.use('/api', createPlanetsRouter(db));
app.use('/api', createLightPollutionRouter(db));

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

// Only start server if run directly (not during tests)
if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  async function shutdown(signal) {
    console.debug(`${signal} received: closing server and DB...`);
    try {
      await db.close();
      server.close(() => {
        console.debug('HTTP server closed');
        process.exit(0);
      });
    } catch (err) {
      console.error('Error during shutdown:', err);
      process.exit(1);
    }
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

