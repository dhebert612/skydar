/* eslint-disable no-undef */
import { expect } from 'chai';
import request from 'supertest';
import app from '../app.mjs';
import planetsRouter from '../routers/planets.mjs';

describe('App middleware', () => {
  // Add a throw route so we can hit the error handler on purpose
  before(() => {
    // eslint-disable-next-line no-unused-vars
    planetsRouter.get('/throw', (req, res) => {
      throw new Error('Thrown error');
    });
  });

  it('404 middleware: unknown route returns JSON 404 with method+url', async () => {
    const path = '/nope';
    const res = await request(app).get(path).expect(404);
    expect(res.headers['content-type'] || '').to.match(/application\/json/i);
    const msg = String(res.body.error || '');
    expect(msg).to.match(/Not Found:/);
    expect(msg).to.include('GET');
    expect(msg).to.include(path);
  });

  it('error handler: thrown error returns JSON 500 with message', async () => {
    const res = await request(app).get('/api/throw').expect(500);
    expect(res.headers['content-type'] || '').to.match(/application\/json/i);
    expect(String(res.body.error || '')).to.match(/Thrown error|Internal Server Error/i);
  });
});