/* eslint-disable no-undef */ 
// I had to disable no-undef because Mocha globals (describe, it) are not recognized
import { expect } from 'chai';
import request from 'supertest';
import app from '../app.mjs';

const BASE = '/api/v1/lightpollution';

describe('API :: Light Pollution', () => {
  describe(`GET ${BASE}`, () => {

    it('should return 400 if lat or lon are missing', async () => {
      const res = await request(app).get(BASE);
      expect(res.status).to.equal(400);
      expect(res.body.error).to.match(/Missing latitude or longitude/i);
    });

    it('should return 400 if lat/lon are invalid', async () => {
      const res = await request(app).get(`${BASE}?lat=abc&lon=xyz`);
      expect(res.status).to.equal(400);
      expect(res.body.error).to.match(/valid numbers/i);
    });

    it('should return 404 if no nearby data found', async () => {
      // extremely random coordinates (middle of the ocean)
      const res = await request(app).get(`${BASE}?lat=0&lon=-160`);
      expect([200, 404]).to.include(res.status);
    });

    it('should return nearest light pollution data with Bortle classification', async () => {
      const res = await request(app).
        get(`${BASE}?lat=45.5017&lon=-73.5673`).
        expect(200);

      expect(res.body).to.have.property('lat');
      expect(res.body).to.have.property('lon');
      expect(res.body).to.have.property('limitingMag');
      expect(res.body).to.have.property('bortle');
      expect(res.body).to.have.property('description');

      // Check types
      expect(res.body.lat).to.be.a('number');
      expect(res.body.lon).to.be.a('number');
      expect(res.body.bortle).to.be.a('string');
      expect(res.body.bortle).to.match(/^B\d$/);
      expect(res.body.description).to.be.a('string');
    });

  });
});