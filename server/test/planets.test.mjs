/* eslint-disable no-undef */
import { expect } from 'chai';
import request from 'supertest';
import express from 'express';
import createPlanetsRouter from '../routers/planets.mjs';

// Fake DB object
const fakeDb = {
  connect: async () => {},
  setCollection: async () => {},
  collection: {
    find: () => ({
      toArray: async () => [
        { name: 'Mars', color: '#ff0000', size: 10, absMag: 1.5 },
        { name: 'Jupiter', color: '#ffaa00', size: 30, absMag: -2.9 },
      ],
    }),
  },
};

// Create a small Express app just for testing
const app = express();
app.use('/api', createPlanetsRouter(fakeDb));