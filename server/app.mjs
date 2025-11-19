import express from 'express';
import compression from 'compression';
import createPlanetsRouter from './routers/planets.mjs';
import createLightPollutionRouter from './routers/lightPollution.mjs';
import { swaggerUi, swaggerSpec } from './swagger.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Creates and configures the main Express application.
 *
 * This function:
 *  - Sets up Swagger API docs
 *  - Enables gzip compression
 *  - Serves static frontend assets
 *  - Registers API routers for planets and light pollution
 *  - Defines 404 and error-handling middleware
 *
 * @function createApp
 *
 * @param {object} db - Database helper injected into the routers.
 *
 * @returns {express.Application} A fully configured Express application.
 *
 * @example
 * import { createApp } from './server/app.mjs';
 * const app = createApp(db);
 * app.listen(3000);
 */
export function createApp(db) {
  const app = express();

  /**
   * Swagger documentation route.
   * Serves API docs at /api-docs.
   */
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  /** Enable gzip compression for API and static responses. */
  app.use(compression());

  /**
   * Serve static frontend assets from /client/dist.
   * - Caches all static files for 1 year (immutable)
   * - BUT forces index.html to always be fetched fresh to avoid SPA navigation bugs
   */
  app.use(
    express.static(path.join(__dirname, '../client/dist'), {
      maxAge: '1y',
      immutable: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  /** Attach API routers. */
  app.use('/api', createPlanetsRouter(db));
  app.use('/api', createLightPollutionRouter(db));

  /**
   * Debug-only route that manually throws an error.
   * Useful for testing the error handler.
   *
   * @example GET /__throw__
   */
  app.get('/__throw__', (req, res, next) => {
    next(new Error('Thrown error'));
  });

  /**
   * 404 "Not Found" middleware.
   * Executes when no route matches the request.
   */
  app.use((req, res, next) => {
    const err = new Error(`Not Found: ${req.method} ${req.originalUrl}`);
    err.status = 404;
    next(err);
  });

  /**
   * Global error-handling middleware.
   *
   * @param {Error} err - The error object.
   * @param {express.Request} req - The incoming request.
   * @param {express.Response} res - The response object.
   * @param {express.NextFunction} _next - Unused next function (ignored).
   */
  app.use((err, req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Internal Server Error' });
  });

  return app;
}