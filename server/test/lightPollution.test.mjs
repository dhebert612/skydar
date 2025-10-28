/* eslint-disable no-undef */
import { expect } from 'chai';
import request from 'supertest';
import express from 'express';
import createLightPollutionRouter from '../routers/lightPollution.mjs';

// Fake DB object
const fakeDb = {
  connect: async () => {},
  setCollection: async () => {},
  collection: {
    findOne: async () => ({
      LimitingMag: 4.5,
    }),
  },
};

// Create a small Express app just for testing
const app = express();
app.use('/api', createLightPollutionRouter(fakeDb));

const BASE = '/api/v1/lightpollution';

describe('API :: Light Pollution', () => {
  describe(`GET ${BASE}`, () => {

    it('should return nearest light pollution data with Bortle classification', async () => {
      const res = await request(app).get(`${BASE}?lat=45.5&lon=-73.6`);
      
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('lat');
      expect(res.body).to.have.property('lon');
      expect(res.body).to.have.property('limitingMag');
      expect(res.body).to.have.property('bortle');
      expect(res.body).to.have.property('description');

      // Check types
      expect(res.body.lat).to.be.a('number');
      expect(res.body.lon).to.be.a('number');
      expect(res.body.limitingMag).to.be.a('number');
      expect(res.body.bortle).to.be.a('string');
      expect(res.body.description).to.be.a('string');
    });

    it('should return 400 if latitude or longitude is missing', async () => {
      const res1 = await request(app).get(`${BASE}?lat=45.5`);
      expect(res1.status).to.equal(400);
      expect(res1.body).to.have.property('error');

      const res2 = await request(app).get(`${BASE}?lon=-73.6`);
      expect(res2.status).to.equal(400);
      expect(res2.body).to.have.property('error');

      const res3 = await request(app).get(`${BASE}`);
      expect(res3.status).to.equal(400);
      expect(res3.body).to.have.property('error');
    });

    it('should return 400 for invalid latitude or longitude', async () => {
      const res1 = await request(app).get(`${BASE}?lat=abc&lon=-73.6`);
      expect(res1.status).to.equal(400);
      expect(res1.body).to.have.property('error');

      const res2 = await request(app).get(`${BASE}?lat=45.5&lon=def`);
      expect(res2.status).to.equal(400);
      expect(res2.body).to.have.property('error');
    });

  });
});
