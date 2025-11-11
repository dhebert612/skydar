/* eslint-disable no-undef */
import { expect } from 'chai';
import request from 'supertest';
import express from 'express';
import createPlanetsRouter from '../routers/planets.mjs';


// Fake DB object
const fakeDb = {
  connect: async () => {},
  setCollection: async () => {
    fakeDb.collection = {
      find: () => ({
        toArray: async () => [
          { 
            name: 'Mars', 
            color: '#ff0000', 
            size: 10, 
            absMag: 1.5,
            rotation: {
              period: 24.6229,
              axialTilt: 25.19
            }
          },
          { 
            name: 'Jupiter', 
            color: '#ffaa00', 
            size: 30, 
            absMag: -2.9,
            rotation: {
              period: 9.9259,
              axialTilt: 3.13
            }
          },
        ],
      }),
    };
  },
  collection: null,
};


// Create a small Express app just for testing
const app = express();
app.use('/api', createPlanetsRouter(fakeDb));

const BASE = '/api/v1/planets/visible';

describe('API :: Planets', () => {
  describe(`GET ${BASE}`, () => {

    it('should return 400 if lat/lon are missing', async () => {
      const res = await request(app).get(BASE);
      expect(res.status).to.equal(400);
      expect(res.body.error || res.body.message).to.match(/lat|lon/i);
    });

    it('should return 400 for invalid latitude', async () => {
      const res = await request(app).get(`${BASE}?lat=100&lon=-73.6`);
      expect(res.status).to.equal(400);
      expect(res.body.error).to.match(/lat/i);
    });

    it('should return 400 for invalid longitude', async () => {
      const res = await request(app).get(`${BASE}?lat=45.5&lon=-999`);
      expect(res.status).to.equal(400);
      expect(res.body.error).to.match(/lon/i);
    });

    it('should return visible planets array when valid params given', async () => {
      const res = await request(app).get(`${BASE}?lat=45.5&lon=-73.6`);
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('planets');
      expect(res.body.planets).to.be.an('array');
    });

    it('should return 400 for invalid altMin value', async () => {
      const res = await request(app).get(`${BASE}?lat=45.5&lon=-73.6&altMin=200`);
      expect(res.status).to.equal(400);
      expect(res.body.error).to.match(/altMin/i);
    });

    it('should return 200 and planets array for valid altMin', async () => {
      const res = await request(app).get(`${BASE}?lat=45.5&lon=-73.6&altMin=30`);
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('planets');
      expect(res.body.planets).to.be.an('array');
    });
  });
});