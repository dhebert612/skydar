/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
import { expect } from 'chai';
import request from 'supertest';
import app from '../app.mjs';

const MTL = { lat: 45.5017, lon: -73.5673 };
const BASE = '/api/v1/planets';

describe('API :: Planets', () => {
  describe(`GET ${BASE}/visible`, () => {
    before(() => {
      // TODO: mock
    });

    after(() => {
      // TODO: cleanup/mocks restore
    });

  });
});

