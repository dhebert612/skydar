/* eslint-disable no-unused-vars */
import express from 'express';
import compression from 'compression';
import createPlanetsRouter from './routers/planets.mjs';
import createLightPollutionRouter from './routers/lightPollution.mjs';
import { swaggerUi, swaggerSpec } from './ swagger.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(db) {
  const app = express();
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use(compression());
  app.use(express.static(path.join(__dirname, '../client/dist'), {
    maxAge: '1y',
    immutable: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));

  app.use('/api', createPlanetsRouter(db));
  app.use('/api', createLightPollutionRouter(db));

  // Test-only helper route
  if (process.env.NODE_ENV === 'test') {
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
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Internal Server Error' });
  });

  return app;
}