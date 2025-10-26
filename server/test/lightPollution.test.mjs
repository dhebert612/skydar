import { expect } from 'chai';
import request from 'supertest';
import app from '../app.mjs';

const MTL = { lat: 45.5017, lon: -73.5673 };
const BASE = '/api/v1/lightpollution';

describe('API :: Light Pollution', () => {
  before(() => {
    // TODO: mock
  });

  after(() => {
    // TODO: restore mock/cleanup
  });

  describe(`GET ${BASE}`, () => {
    
  });
});