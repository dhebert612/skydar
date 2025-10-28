// server/app.mjs
import express from 'express';
import compression from 'compression';
import createPlanetsRouter from './routers/planets.mjs';
import createLightPollutionRouter from './routers/lightPollution.mjs';

export default function createApp(db) {
  const app = express();

  app.use(compression());
  app.use('/api', createPlanetsRouter(db));
  app.use('/api', createLightPollutionRouter(db));

  // Test-only helper route to exercise the error handler
  if (process.env.NODE_ENV === 'test') {
    // eslint-disable-next-line no-unused-vars
    app.get('/__throw__', (req, res) => { 
      throw new Error('Thrown error'); 
    });
  }

  // 404 middleware
  app.use((req, res, next) => {
    const err = new Error(`Not Found: ${req.method} ${req.originalUrl}`);
    err.status = 404;
    next(err);
  });

  // Error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Internal Server Error' });
  });

  return app;
}

// ---- Boot only when not under tests ----
if (process.env.NODE_ENV !== 'test') {
  const { db } = await import('./db/db.mjs');
  const app = createApp(db);

  const PORT = process.env.PORT || 3000;
  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  async function shutdown(signal) {
    console.debug(`${signal} received: closing server and DB...`);
    try {
      await db.close?.();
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
